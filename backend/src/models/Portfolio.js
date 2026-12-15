import mongoose from 'mongoose';

const educationSchema = new mongoose.Schema(
  {
    institution: {
      type: String,
      required: [true, 'Institution name is required'],
      trim: true,
      maxlength: [120, 'Institution name cannot exceed 120 characters'],
    },
    degree: {
      type: String,
      required: [true, 'Degree or program is required'],
      trim: true,
      maxlength: [120, 'Degree cannot exceed 120 characters'],
    },
    fieldOfStudy: {
      type: String,
      default: '',
      trim: true,
      maxlength: [120, 'Field of study cannot exceed 120 characters'],
    },
    startYear: {
      type: String,
      default: '',
      trim: true,
      maxlength: [20, 'Start year cannot exceed 20 characters'],
    },
    endYear: {
      type: String,
      default: '',
      trim: true,
      maxlength: [20, 'End year cannot exceed 20 characters'],
    },
  },
  { _id: true }
);

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Skill name is required'],
      trim: true,
      maxlength: [50, 'Skill name cannot exceed 50 characters'],
    },
    category: {
      type: String,
      default: 'General',
      trim: true,
      maxlength: [40, 'Skill category cannot exceed 40 characters'],
    },
  },
  { _id: true }
);

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      maxlength: [120, 'Project title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Project description is required'],
      trim: true,
      maxlength: [2000, 'Project description cannot exceed 2000 characters'],
    },
    technologies: {
      type: [String],
      default: [],
    },
    projectLink: {
      type: String,
      default: '',
      trim: true,
      maxlength: [500, 'Project link cannot exceed 500 characters'],
    },
  },
  { timestamps: true }
);

const portfolioSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    profilePhoto: {
      type: String,
      default: '',
      trim: true,
    },
    title: {
      type: String,
      default: '',
      trim: true,
      maxlength: [120, 'Professional title cannot exceed 120 characters'],
    },
    bio: {
      type: String,
      default: '',
      trim: true,
      maxlength: [1500, 'Bio cannot exceed 1500 characters'],
    },
    contactEmail: {
      type: String,
      default: '',
      trim: true,
      lowercase: true,
    },
    location: {
      type: String,
      default: '',
      trim: true,
      maxlength: [100, 'Location cannot exceed 100 characters'],
    },
    education: {
      type: [educationSchema],
      default: [],
    },
    socialLinks: {
      github: { type: String, default: '', trim: true },
      linkedin: { type: String, default: '', trim: true },
      twitter: { type: String, default: '', trim: true },
      website: { type: String, default: '', trim: true },
    },
    skills: {
      type: [skillSchema],
      default: [],
    },
    projects: {
      type: [projectSchema],
      default: [],
    },
  },
  { timestamps: true }
);

const Portfolio = mongoose.model('Portfolio', portfolioSchema);

export default Portfolio;
