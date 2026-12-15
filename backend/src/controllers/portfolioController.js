import mongoose from 'mongoose';
import Portfolio from '../models/Portfolio.js';
import User from '../models/User.js';

const isSafeHttpUrl = (value) => {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const isValidPhoto = (value) => {
  if (!value) return true;
  if (isSafeHttpUrl(value)) return true;
  return /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(value);
};

const normalizeTechnologies = (technologies) => {
  if (Array.isArray(technologies)) {
    return technologies
      .map((item) => String(item).trim())
      .filter(Boolean);
  }
  if (typeof technologies === 'string') {
    return technologies
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

const findOrCreatePortfolioForUser = async (user) => {
  let portfolio = await Portfolio.findOne({ user: user._id });
  if (!portfolio) {
    portfolio = await Portfolio.create({
      user: user._id,
      username: user.username,
      name: user.name,
      contactEmail: user.email,
    });
  }
  return portfolio;
};

export const getMyPortfolio = async (req, res, next) => {
  try {
    const portfolio = await findOrCreatePortfolioForUser(req.user);
    res.status(200).json({ portfolio });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const {
      name,
      username,
      profilePhoto,
      title,
      bio,
      contactEmail,
      location,
      education,
      socialLinks,
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Full name is required.' });
    }

    if (profilePhoto && !isValidPhoto(profilePhoto.trim())) {
      return res.status(400).json({
        message: 'Profile photo must be a valid http(s) URL or uploaded image.',
      });
    }

    if (contactEmail && !/^\S+@\S+\.\S+$/.test(contactEmail.trim())) {
      return res.status(400).json({ message: 'Please provide a valid contact email address.' });
    }

    const linkFields = ['github', 'linkedin', 'twitter', 'website'];
    if (socialLinks && typeof socialLinks === 'object') {
      for (const field of linkFields) {
        const val = socialLinks[field]?.trim();
        if (val && !isSafeHttpUrl(val)) {
          return res.status(400).json({
            message: `Invalid ${field} URL. Links must start with http:// or https://`,
          });
        }
      }
    }

    const portfolio = await findOrCreatePortfolioForUser(req.user);

    if (username !== undefined) {
      const normalizedUsername = username.trim().toLowerCase();
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(normalizedUsername) || normalizedUsername.length < 3 || normalizedUsername.length > 30) {
        return res.status(400).json({
          message: 'Username must be 3-30 characters and contain only lowercase letters, numbers, and single hyphens.',
        });
      }

      if (normalizedUsername !== req.user.username) {
        const existing = await User.findOne({
          username: normalizedUsername,
          _id: { $ne: req.user._id },
        });
        if (existing) {
          return res.status(409).json({ message: 'This username is already taken.' });
        }
        req.user.username = normalizedUsername;
        portfolio.username = normalizedUsername;
      }
    }

    req.user.name = name.trim();
    await req.user.save();

    portfolio.name = name.trim();
    portfolio.profilePhoto = profilePhoto !== undefined ? profilePhoto.trim() : portfolio.profilePhoto;
    portfolio.title = title !== undefined ? title.trim() : portfolio.title;
    portfolio.bio = bio !== undefined ? bio.trim() : portfolio.bio;
    portfolio.contactEmail = contactEmail !== undefined ? contactEmail.trim().toLowerCase() : portfolio.contactEmail;
    portfolio.location = location !== undefined ? location.trim() : portfolio.location;

    if (Array.isArray(education)) {
      const cleanedEducation = [];
      for (const entry of education) {
        if (!entry.institution?.trim() || !entry.degree?.trim()) {
          return res.status(400).json({
            message: 'Each education entry requires an institution and degree.',
          });
        }
        cleanedEducation.push({
          institution: entry.institution.trim(),
          degree: entry.degree.trim(),
          fieldOfStudy: entry.fieldOfStudy?.trim() || '',
          startYear: entry.startYear?.trim() || '',
          endYear: entry.endYear?.trim() || '',
        });
      }
      portfolio.education = cleanedEducation;
    }

    if (socialLinks && typeof socialLinks === 'object') {
      portfolio.socialLinks = {
        github: socialLinks.github?.trim() || '',
        linkedin: socialLinks.linkedin?.trim() || '',
        twitter: socialLinks.twitter?.trim() || '',
        website: socialLinks.website?.trim() || '',
      };
    }

    await portfolio.save();

    res.status(200).json({
      message: 'Profile updated successfully.',
      portfolio,
      user: {
        id: req.user._id,
        name: req.user.name,
        username: req.user.username,
        email: req.user.email,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const addSkill = async (req, res, next) => {
  try {
    const { name, category } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Skill name is required.' });
    }

    const trimmedName = name.trim();
    const portfolio = await findOrCreatePortfolioForUser(req.user);

    const duplicate = portfolio.skills.some(
      (skill) => skill.name.toLowerCase() === trimmedName.toLowerCase()
    );
    if (duplicate) {
      return res.status(409).json({ message: `"${trimmedName}" is already in your skills list.` });
    }

    portfolio.skills.push({
      name: trimmedName,
      category: category?.trim() || 'General',
    });

    await portfolio.save();

    res.status(201).json({
      message: 'Skill added successfully.',
      skills: portfolio.skills,
      portfolio,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteSkill = async (req, res, next) => {
  try {
    const { skillId } = req.params;
    const portfolio = await findOrCreatePortfolioForUser(req.user);

    const skill = portfolio.skills.id(skillId);
    if (!skill) {
      return res.status(404).json({ message: 'Skill not found.' });
    }

    skill.deleteOne();
    await portfolio.save();

    res.status(200).json({
      message: 'Skill deleted successfully.',
      skills: portfolio.skills,
      portfolio,
    });
  } catch (error) {
    next(error);
  }
};

export const addProject = async (req, res, next) => {
  try {
    const { title, description, technologies, projectLink } = req.body;

    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({ message: 'Project title and description are required.' });
    }

    if (projectLink?.trim() && !isSafeHttpUrl(projectLink.trim())) {
      return res.status(400).json({
        message: 'Project link must be a valid URL starting with http:// or https://',
      });
    }

    const portfolio = await findOrCreatePortfolioForUser(req.user);

    portfolio.projects.unshift({
      title: title.trim(),
      description: description.trim(),
      technologies: normalizeTechnologies(technologies),
      projectLink: projectLink?.trim() || '',
    });

    await portfolio.save();

    res.status(201).json({
      message: 'Project added successfully.',
      projects: portfolio.projects,
      portfolio,
    });
  } catch (error) {
    next(error);
  }
};

export const updateProject = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { title, description, technologies, projectLink } = req.body;

    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({ message: 'Project title and description are required.' });
    }

    if (projectLink?.trim() && !isSafeHttpUrl(projectLink.trim())) {
      return res.status(400).json({
        message: 'Project link must be a valid URL starting with http:// or https://',
      });
    }

    const portfolio = await findOrCreatePortfolioForUser(req.user);
    const project = portfolio.projects.id(projectId);

    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    project.title = title.trim();
    project.description = description.trim();
    project.technologies = normalizeTechnologies(technologies);
    project.projectLink = projectLink?.trim() || '';

    await portfolio.save();

    res.status(200).json({
      message: 'Project updated successfully.',
      projects: portfolio.projects,
      portfolio,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProject = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const portfolio = await findOrCreatePortfolioForUser(req.user);

    const project = portfolio.projects.id(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    project.deleteOne();
    await portfolio.save();

    res.status(200).json({
      message: 'Project deleted successfully.',
      projects: portfolio.projects,
      portfolio,
    });
  } catch (error) {
    next(error);
  }
};

export const getPublicPortfolio = async (req, res, next) => {
  try {
    const { identifier } = req.params;
    const normalized = identifier.trim().toLowerCase();

    let portfolio = await Portfolio.findOne({ username: normalized }).select('-__v');

    if (!portfolio && mongoose.Types.ObjectId.isValid(identifier)) {
      portfolio = await Portfolio.findOne({
        $or: [{ _id: identifier }, { user: identifier }],
      }).select('-__v');
    }

    if (!portfolio) {
      return res.status(404).json({ message: 'Portfolio not found.' });
    }

    res.status(200).json({ portfolio });
  } catch (error) {
    next(error);
  }
};
