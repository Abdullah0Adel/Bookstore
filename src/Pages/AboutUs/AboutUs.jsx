import React, { useEffect, useRef, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import './AboutUs.css'

const AboutUs = () => {
  const [isVisible, setIsVisible] = useState({});
  const cardRefs = useRef([]);
  const contactRef = useRef(null);

  useEffect(() => {
    const observers = [];
    
    // Observer for mission cards
    cardRefs.current.forEach((card, index) => {
      if (card) {
        const observer = new IntersectionObserver(
          ([entry]) => {
            if (entry.isIntersecting) {
              setIsVisible(prev => ({ ...prev, [`card-${index}`]: true }));
            }
          },
          { threshold: 0.2 }
        );
        observer.observe(card);
        observers.push(observer);
      }
    });

    // Observer for contact section
    if (contactRef.current) {
      const contactObserver = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setIsVisible(prev => ({ ...prev, contact: true }));
          }
        },
        { threshold: 0.1 }
      );
      contactObserver.observe(contactRef.current);
      observers.push(contactObserver);
    }

    return () => observers.forEach(observer => observer.disconnect());
  }, []);

  const missionCards = [
    {
      title: "Quality Selection",
      description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Mauris et ultrices est. Aliquam in justo varius, sagittis neque et, rhoncus ipsum ut est. Nullam vel risus id nunc vestibulum dignissim. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Mauris et ultrices est. Aliquam in justo varius.",
      link: "View More →",
      delay: "0ms"
    },
    {
      title: "Exceptional Service",
      description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Mauris et ultrices est. Aliquam in justo varius, sagittis neque et, rhoncus ipsum ut est. Nullam vel risus id nunc vestibulum dignissim. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Mauris et ultrices est. Aliquam in justo varius.",
      link: "View More →",
      delay: "200ms"
    },
    {
      title: "Set Up Stores",
      description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Mauris et ultrices est. Aliquam in justo varius, sagittis neque et, rhoncus ipsum ut est. Nullam vel risus id nunc vestibulum dignissim. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Mauris et ultrices est. Aliquam in justo varius.",
      link: "Soon",
      delay: "400ms"
    }
  ];

  const contactInfo = [
    { icon: "📞", text: "01123456789", type: "phone" },
    { icon: "✉️", text: "Example@gmail.com", type: "email" },
    { icon: "📍", text: "adipiscing elit. Mauris et ultrices elit. Aliquam in justo varius.", type: "address" }
  ];

  return (
    <div className="about-us">
      <style jsx>{`
      `}</style>

      {/* Mission Section */}
      <section className="mission-section">
        <div className="container">
          <h2 className="text-center mission-title">Our Mission</h2>
          
          {/* Mobile Swiper */}
          <div className="d-md-none">
            <Swiper
              modules={[Navigation, Pagination, Autoplay]}
              spaceBetween={30}
              slidesPerView={1}
              navigation
              pagination={{ clickable: true }}
              autoplay={{ delay: 3000 }}
              className="swiper-container"
            >
              {missionCards.map((card, index) => (
                <SwiperSlide key={index}>
                  <div className="mission-card">
                    <h3 className="card-title">{card.title}</h3>
                    <p className="card-description">{card.description}</p>
                    <a href="#" className="card-link">{card.link}</a>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>

          {/* Desktop Grid */}
          <div className="row d-none d-md-flex">
            {missionCards.map((card, index) => (
              <div key={index} className="col-md-4">
                <div
                  ref={el => cardRefs.current[index] = el}
                  className={`mission-card ${isVisible[`card-${index}`] ? 'visible' : ''}`}
                  style={{ 
                    transitionDelay: card.delay,
                    animationDelay: card.delay 
                  }}
                >
                  <h3 className="card-title">{card.title}</h3>
                  <p className="card-description">{card.description}</p>
                  <a href="#" className="card-link">{card.link}</a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="contact-section" ref={contactRef}>
        <div className="container">
          <div className="row">
            <div className="col-lg-6">
              <div className={`contact-content ${isVisible.contact ? 'visible' : ''}`}>
                <h2 className="contact-title">Have a Questions?</h2>
                <h3 className="contact-subtitle">Get in Touch</h3>
                <p className="contact-description">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Mauris et
                  ultrices est. Aliquam in justo varius, sagittis neque et, rhoncus nisl.
                </p>
                
                <div className="contact-info">
                  {contactInfo.map((info, index) => (
                    <div key={index} className="contact-item">
                      <div className="contact-icon">{info.icon}</div>
                      <span>{info.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="col-lg-6">
              <div className={`contact-form ${isVisible.contact ? 'visible' : ''}`}>
                <div>
                  <div className="row">
                    <div className="col-md-6">
                      <div className="form-group">
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Name"
                        />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="form-group">
                        <input
                          type="email"
                          className="form-control"
                          placeholder="Email Address"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="form-group">
                    <textarea
                      className="form-control"
                      rows="6"
                      placeholder="Your Message"
                    ></textarea>
                  </div>
                  <button type="button" className="submit-btn">
                    Send Message
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutUs;