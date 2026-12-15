import { Link } from 'react-router-dom';
import { Briefcase } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <Briefcase className="h-4 w-4" />
          </span>
          <span>FolioCraft</span>
        </div>

        <p className="text-center text-sm text-slate-500">
          Create, manage, and share your professional portfolio in minutes.
        </p>

        <div className="flex items-center gap-5 text-sm font-medium text-slate-600">
          <Link to="/" className="hover:text-indigo-600">
            Home
          </Link>
          <Link to="/register" className="hover:text-indigo-600">
            Register
          </Link>
          <Link to="/login" className="hover:text-indigo-600">
            Log in
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
