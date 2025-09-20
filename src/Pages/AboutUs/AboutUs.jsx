import React, { useEffect, useRef, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import styles from './AboutUs.module.css';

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
    <div className={styles.aboutUs}>
      {/* Mission Section */}
      <section className={styles.missionSection}>
        <div className="container">
          <h2 className={`text-center ${styles.missionTitle}`}>Our Mission</h2>
          
          {/* Mobile Swiper */}
          <div className="d-md-none">
            <Swiper
              modules={[Navigation, Pagination, Autoplay]}
              spaceBetween={30}
              slidesPerView={1}
              navigation
              pagination={{ clickable: true }}
              autoplay={{ delay: 3000 }}
              className={styles.swiperContainer}
            >
              {missionCards.map((card, index) => (
                <SwiperSlide key={index}>
                  <div className={styles.missionCard}>
                    <h3 className={styles.cardTitle}>{card.title}</h3>
                    <p className={styles.cardDescription}>{card.description}</p>
                    <a href="#" className={styles.cardLink}>{card.link}</a>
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
                  className={`${styles.missionCard} ${isVisible[`card-${index}`] ? styles.visible : ''}`}
                  style={{ 
                    transitionDelay: card.delay,
                    animationDelay: card.delay 
                  }}
                >
                  <h3 className={styles.cardTitle}>{card.title}</h3>
                  <p className={styles.cardDescription}>{card.description}</p>
                  <a href="#" className={styles.cardLink}>{card.link}</a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className={styles.contactSection} ref={contactRef}>
        <div className="container">
          <div className="row">
            <div className="col-lg-6">
              <div className={`${styles.contactContent} ${isVisible.contact ? styles.visible : ''}`}>
                <h2 className={styles.contactTitle}>Have a Questions?</h2>
                <h3 className={styles.contactSubtitle}>Get in Touch</h3>
                <p className={styles.contactDescription}>
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Mauris et
                  ultrices est. Aliquam in justo varius, sagittis neque et, rhoncus nisl.
                </p>
                
                <div className={styles.contactInfo}>
                  {contactInfo.map((info, index) => (
                    <div key={index} className={styles.contactItem}>
                      <div className={styles.contactIcon}>{info.icon}</div>
                      <span>{info.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="col-lg-6">
              <div className={`${styles.contactForm} ${isVisible.contact ? styles.visible : ''}`}>
                <div>
                  <div className="row">
                    <div className="col-md-6">
                      <div className={styles.formGroup}>
                        <input
                          type="text"
                          className={`form-control ${styles.formControl}`}
                          placeholder="Name"
                        />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className={styles.formGroup}>
                        <input
                          type="email"
                          className={`form-control ${styles.formControl}`}
                          placeholder="Email Address"
                        />
                      </div>
                    </div>
                  </div>
                  <div className={styles.formGroup}>
                    <textarea
                      className={`form-control ${styles.formControl}`}
                      rows="6"
                      placeholder="Your Message"
                    ></textarea>
                  </div>
                  <button type="button" className={styles.submitBtn}>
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