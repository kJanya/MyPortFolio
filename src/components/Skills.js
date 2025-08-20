import { Container, Row, Col } from "react-bootstrap";
import "./Skills.css";

const skills = {
  languages: ["C", "C++", "JavaScript", "Java", "HTML", "CSS", "SQL", "Python", "ML"],
  frameworks: ["React.js", "Node.js", "Express.js", "Bootstrap", "Spring Boot", "MongoDB"],
  fundamentals: ["Data Structures & Algorithms", "OOP", "DBMS", "Operating Systems", "Computer Networks"],
  tools: ["Git", "GitHub", "VS Code", "Postman", "Power BI"]
};

export const Skills = () => {
  const Card = ({ title, list }) => (
    <Col xs={12} md={6} lg={3} className="mb-3">
      <div className="skills-card">
        <h3 className="skills-title">{title}</h3>
        <ul className="skills-list" role="list">
          {list.map((item) => (
            <li key={item} className="skill-pill">{item}</li>
          ))}
        </ul>
      </div>
    </Col>
  );

  return (
    <section className="skills-section" id="skills" aria-labelledby="skills-heading">
      <Container>
        <Row>
          <Col xs={12}>
            <h2 id="skills-heading" className="skills-heading" >Skills</h2>
            <p className="skills-subtitle">My current stack and core CS foundations.</p>
          </Col>
        </Row>
        <Row className="skills-grid">
          <Card title="Languages" list={skills.languages} />
          <Card title="Frameworks" list={skills.frameworks} />
          <Card title="CS Fundamentals" list={skills.fundamentals} />
          <Card title="Tools" list={skills.tools} />
        </Row>
      </Container>
    </section>
  );
};
