import { FaLinkedin, FaGithub, FaEnvelope } from "react-icons/fa";

export const Footer = () => {
  return (
    <footer className="footer text-center py-4">
      <div className="d-flex justify-content-center gap-4">
        <a
          href="mailto:kjanya19@gmail.com"
          className="footer-icon"
          aria-label="Email"
        >
          <FaEnvelope size={28} />
        </a>
        <a
          href="https://www.linkedin.com/in/janya-jaiswal-16b5b724a"
          target="_blank"
          rel="noreferrer"
          className="footer-icon"
          aria-label="LinkedIn"
        >
          <FaLinkedin size={28} />
        </a>
        <a
          href="https://github.com/kJanya"
          target="_blank"
          rel="noreferrer"
          className="footer-icon"
          aria-label="GitHub"
        >
          <FaGithub size={28} />
        </a>
      </div>
      <small className="d-block mt-3 text-white">
        © {new Date().getFullYear()} Janya Jaiswal
      </small>
    </footer>
  );
};
