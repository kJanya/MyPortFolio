// src/components/Contact.jsx
import { useState } from "react";
import { Container, Row, Col, Form, Button, Alert, Spinner } from "react-bootstrap";
import contactImg from "../assets/img/contact-img.png";
import "animate.css";
import TrackVisibility from "react-on-screen";

const FORMSPREE_ENDPOINT = "https://formspree.io/f/xrblwong" // <-- paste your endpoint

const Contact = () => {
  const formInitialDetails = {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    message: "",
    gotcha: "", // honeypot (leave empty)
  };

  const [formDetails, setFormDetails] = useState(formInitialDetails);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ success: null, message: "" });

  const onFormUpdate = (field, value) =>
    setFormDetails((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus({ success: null, message: "" });

    // Basic validation
    if (!formDetails.firstName || !formDetails.email || !formDetails.message) {
      setSubmitting(false);
      setStatus({
        success: false,
        message: "Please fill First Name, Email, and Message.",
      });
      return;
    }

    try {
      const resp = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json", // important for JSON response
        },
        body: JSON.stringify({
          firstName: formDetails.firstName,
          lastName: formDetails.lastName,
          email: formDetails.email, // keep key as 'email' so Reply-To works
          phone: formDetails.phone,
          message: formDetails.message,
          _subject: `Message from ${formDetails.firstName} ${formDetails.lastName || ""}`,
          _replyto: formDetails.email,
          _gotcha: formDetails.gotcha, // spam honeypot (should be empty)
        }),
      });

      const result = await resp.json().catch(() => ({}));

      if (!resp.ok) {
        const msg =
          result?.errors?.[0]?.message ||
          result?.message ||
          `Request failed (HTTP ${resp.status})`;
        throw new Error(msg);
      }

      setStatus({ success: true, message: "Message sent successfully 🎉" });
      setFormDetails(formInitialDetails);
    } catch (err) {
      console.error("Formspree submit error:", err);
      setStatus({
        success: false,
        message: "Could not send the message. Please try again in a bit.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="contact" id="connect">
      <Container>
        <Row className="align-items-center">
          <Col xs={12} md={6} className="mb-4 mb-md-0">
            <TrackVisibility>
              {({ isVisible }) => (
                <img
                  className={isVisible ? "animate__animated animate__zoomIn" : ""}
                  src={contactImg}
                  alt="Contact"
                  style={{ maxWidth: "100%", height: "auto" }}
                />
              )}
            </TrackVisibility>
          </Col>

          <Col xs={12} md={6}>
            <TrackVisibility>
              {({ isVisible }) => (
                <div className={isVisible ? "animate__animated animate__fadeIn" : ""}>
                  <h2 className="mb-3">Get In Touch</h2>

                  {status.message && (
                    <Alert
                      variant={status.success ? "success" : "danger"}
                      onClose={() => setStatus({ success: null, message: "" })}
                      dismissible
                    >
                      {status.message}
                    </Alert>
                  )}

                  <Form onSubmit={handleSubmit} noValidate>
                    <Row>
                      <Col xs={12} sm={6} className="mb-3">
                        <Form.Control
                          type="text"
                          placeholder="First Name *"
                          value={formDetails.firstName}
                          onChange={(e) => onFormUpdate("firstName", e.target.value)}
                          required
                        />
                      </Col>

                      <Col xs={12} sm={6} className="mb-3">
                        <Form.Control
                          type="text"
                          placeholder="Last Name"
                          value={formDetails.lastName}
                          onChange={(e) => onFormUpdate("lastName", e.target.value)}
                        />
                      </Col>

                      <Col xs={12} sm={6} className="mb-3">
                        <Form.Control
                          type="email"
                          placeholder="Email Address *"
                          value={formDetails.email}
                          onChange={(e) => onFormUpdate("email", e.target.value)}
                          required
                        />
                      </Col>

                      <Col xs={12} sm={6} className="mb-3">
                        <Form.Control
                          type="tel"
                          placeholder="Phone No."
                          value={formDetails.phone}
                          onChange={(e) => onFormUpdate("phone", e.target.value)}
                        />
                      </Col>

                      <Col xs={12} className="mb-3">
                        <Form.Control
                          as="textarea"
                          rows={6}
                          placeholder="Message *"
                          value={formDetails.message}
                          onChange={(e) => onFormUpdate("message", e.target.value)}
                          required
                        />
                      </Col>

                      {/* Honeypot field (hidden): real users won't fill this */}
                      <input
                        type="text"
                        name="_gotcha"
                        value={formDetails.gotcha}
                        onChange={(e) => onFormUpdate("gotcha", e.target.value)}
                        style={{ display: "none" }}
                        tabIndex={-1}
                        autoComplete="off"
                      />

                      <Col xs={12}>
                        <Button
                          type="submit"
                          variant="primary"
                          disabled={submitting}
                          className="px-4"
                        >
                          {submitting ? (
                            <>
                              <Spinner
                                as="span"
                                animation="border"
                                size="sm"
                                role="status"
                                aria-hidden="true"
                                className="me-2"
                              />
                              Sending...
                            </>
                          ) : (
                            "Send"
                          )}
                        </Button>
                      </Col>
                    </Row>
                  </Form>
                </div>
              )}
            </TrackVisibility>
          </Col>
        </Row>
      </Container>
    </section>
  );
};

export default Contact;
