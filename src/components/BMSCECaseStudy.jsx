import CaseStudyHero from "./CaseStudyHero";
import { useEffect, useState } from "react";
function renderCaseStudyBlock(block) {
  const content = block.content || {};

  switch (block.block_type) {
    case "text":
      return (
        <section key={block.id} className="dynamic-block dynamic-block-text">
          {content.title && <h2>{content.title}</h2>}
          {content.description && <p>{content.description}</p>}
        </section>
      );

    case "image":
      return (
        <section key={block.id} className="dynamic-block dynamic-block-image">
          {content.title && <h2>{content.title}</h2>}
          {content.imageUrl && (
            <div className="case-study-image">
              <img src={content.imageUrl} alt={content.title || "Project image"} />
            </div>
          )}
        </section>
      );

    case "gallery":
      return (
        <section key={block.id} className="dynamic-block dynamic-block-gallery">
          {content.title && <h2>{content.title}</h2>}
          <div>
            {(content.imageUrls || []).map((url, index) => (
              <div className="case-study-image" key={index}>
                <img src={url} alt={`Gallery ${index + 1}`} />
              </div>
            ))}
          </div>
        </section>
      );

    case "video":
      return (
        <section key={block.id} className="dynamic-block dynamic-block-video">
          {content.title && <h2>{content.title}</h2>}
          {content.videoUrl && (
            <div className="case-study-image dynamic-video-frame">
              <video src={content.videoUrl} controls />
            </div>
          )}
        </section>
      );

    case "image-text":
      return (
        <section key={block.id} className="dynamic-block dynamic-block-image-text">
          {content.title && <h2>{content.title}</h2>}
          {content.description && <p>{content.description}</p>}
          {content.imageUrl && (
            <div className="case-study-image">
              <img src={content.imageUrl} alt={content.title || "Project image"} />
            </div>
          )}
        </section>
      );

    case "before-after":
      return (
        <section key={block.id} className="dynamic-block dynamic-block-before-after">
          <div>
            {content.beforeImageUrl && (
              <div className="case-study-image">
                <img src={content.beforeImageUrl} alt="Before" />
              </div>
            )}
            {content.afterImageUrl && (
              <div className="case-study-image">
                <img src={content.afterImageUrl} alt="After" />
              </div>
            )}
          </div>
        </section>
      );

    case "feature-cards":
      return (
        <section key={block.id} className="dynamic-block dynamic-block-feature-cards">
          {content.title && <h2>{content.title}</h2>}
          {content.description && <p>{content.description}</p>}
          <div>
            {(content.cards || []).map((card, index) => (
              <div key={index}>
                <h3>{card.title}</h3>
                <p>{card.description}</p>
              </div>
            ))}
          </div>
        </section>
      );

    case "full-width-banner":
      return (
        <section key={block.id} className="dynamic-block dynamic-block-full-width-banner">
          {content.imageUrl && (
            <div className="case-study-image">
              <img src={content.imageUrl} alt={content.title || "Project banner"} />
            </div>
          )}
          {content.title && <h2>{content.title}</h2>}
          {content.description && <p>{content.description}</p>}
        </section>
      );

    default:
      return null;
  }
}

function BMSCECaseStudy() {
    const [sections, setSections] = useState([]);
  const [sectionsLoading, setSectionsLoading] = useState(true);
  const [sectionsError, setSectionsError] = useState("");
  const [blocks, setBlocks] = useState([]);
const [blocksLoading, setBlocksLoading] = useState(true);
const [blocksError, setBlocksError] = useState("");

    useEffect(() => {
    let cancelled = false;

    async function loadSections() {
      try {
        const response = await fetch("http://localhost:5000/api/projects/3/sections");

        if (!response.ok) {
          throw new Error("Unable to load BMSCE sections.");
        }

        const result = await response.json();

        if (!cancelled) {
          setSections(result.sections || []);
        }
      } catch (error) {
        if (!cancelled) {
          setSectionsError(error.message);
        }
      } finally {
        if (!cancelled) {
          setSectionsLoading(false);
        }
      }
    }

    loadSections();
    loadBlocks();
     
    async function loadBlocks() {
  try {
    const response = await fetch(
      "http://localhost:5000/api/projects/3/blocks"
    );

    if (!response.ok) {
      throw new Error("Unable to load BMSCE blocks.");
    }

    const result = await response.json();

    if (!cancelled) {
      setBlocks(result.blocks || []);
    }
  } catch (error) {
    if (!cancelled) {
      setBlocksError(error.message);
    }
  } finally {
    if (!cancelled) {
      setBlocksLoading(false);
    }
  }
}

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="case-study">
      
      {/* Hero */}
      
<CaseStudyHero
  category="WEB · PRODUCT · UI DESIGN"
  title="BMSCE Events Portal"
  intro="A centralized platform that brings college events and club activities together, helping students discover what's happening on campus."
  role="Frontend Development & UI"
  technology="HTML · CSS · JavaScript"
  year="2026"
  image="/assets/hero-events.png"
  imageAlt="BMSCE Events Portal homepage interface"
/>



      
      {/* Overview */}
      <section className="case-study-section bmsce-overview">
        <p className="section-label">OVERVIEW</p>

        <div className="bmsce-overview-grid">
          <div className="case-study-content">
            <h2>Making campus events easier to discover.</h2>

            <p>
              College events, workshops and club activities are
              announced across different channels. The BMSCE Events
              Portal brings event information together in one place,
              helping students discover upcoming activities and
              explore what's happening on campus.
            </p>
          </div>

          <div className="bmsce-overview-details">
            <div>
              <span>PROJECT</span>
              <p>BMSCE Events Portal</p>
            </div>

            <div>
              <span>FOCUS</span>
              <p>Event discovery & accessibility</p>
            </div>

            <div>
              <span>MY ROLE</span>
              <p>Frontend development and UI</p>
            </div>

            <div>
              <span>BUILT WITH</span>
              <p>HTML, CSS and JavaScript</p>
            </div>
          </div>
        </div>
      </section>


      {/* Problem */}
      
      {/* Problem */}
      <section className="case-study-section bmsce-problem">
        <p className="section-label"> THE PROBLEM</p>

        
<div className="bmsce-problem-heading">
  <h2>
    Campus events are happening.
    <br />
    But finding them isn't always easy.
  </h2>

  <p>
    Event announcements can be spread across multiple
    channels, making it harder for students to find
    upcoming activities and keep track of the details.
  </p>
</div>


        <div className="bmsce-problem-grid">
          <article className="bmsce-problem-card">
            <span>01</span>
            <h3>SCATTERED INFORMATION</h3>
            <p>
              Event announcements are shared across different
              platforms instead of one central destination.
            </p>
          </article>

          <article className="bmsce-problem-card">
            <span>02</span>
            <h3>DIFFICULT DISCOVERY</h3>
            <p>
              Students may miss activities that interest them
              when event information is difficult to find.
            </p>
          </article>

          <article className="bmsce-problem-card">
            <span>03</span>
            <h3>UNCLEAR EVENT DETAILS</h3>
            <p>
              Students need an easy way to find important
              information such as event timings and venues.
            </p>
          </article>
        </div>
      </section>


    
      {/* Solution */}
      <section className="case-study-section bmsce-solution">
        <p className="section-label">THE SOLUTION</p>

        <div className="bmsce-solution-heading">
          <h2>A single place for campus activities.</h2>

          <p>
            The portal brings event information together in one
            interface, making it easier for students to browse
            activities and find relevant event details.
          </p>
        </div>

        <div className="bmsce-solution-list">
          <div className="bmsce-solution-item">
            <span>01</span>
            <div>
              <h3>DISCOVER EVENTS</h3>
              <p>
                Browse campus events and club activities from
                one centralized platform.
              </p>
            </div>
            
          </div>

          <div className="bmsce-solution-item">
            <span>02</span>
            <div>
              <h3>EXPLORE DETAILS</h3>
              <p>
                Find relevant information about events in a
                clear, organized interface.
              </p>
            </div>
            
          </div>

          <div className="bmsce-solution-item">
            <span>03</span>
            <div>
              <h3>ACCESS CLUB ACTIVITIES</h3>
              <p>
                Explore activities and opportunities across
                different college clubs.
              </p>
            </div>
            
          </div>
        </div>
      </section>


      
      {/* Interface */}
      <section className="case-study-section bmsce-interface">
        <p className="section-label">THE INTERFACE</p>

        <div className="bmsce-interface-heading">
          <h2>Designed for easy browsing.</h2>

          <p>
            The portal brings event discovery, club activities
            and event information into a clear, consistent
            interface, helping students explore campus life.
          </p>
        </div>

        <div className="bmsce-screen-grid">
          <article className="bmsce-screen-card bmsce-screen-featured">
            <div className="bmsce-screen-image">
              <img
                src="/assets/dashboard.png"
                alt="BMSCE Events Portal dashboard"
              />
            </div>
            <div className="bmsce-screen-caption">
              <span>01 / DASHBOARD</span>
              <p>Explore events and discover what's happening.</p>
            </div>
          </article>

          <article className="bmsce-screen-card">
            <div className="bmsce-screen-image">
              <img
                src="/assets/clubs.png"
                alt="BMSCE college clubs interface"
              />
            </div>
            <div className="bmsce-screen-caption">
              <span>02 / CLUBS</span>
              <p>Discover student clubs and their activities.</p>
            </div>
          </article>

          <article className="bmsce-screen-card">
            <div className="bmsce-screen-image">
              <img
                src="/assets/event-details.png"
                alt="BMSCE event details interface"
              />
            </div>
            <div className="bmsce-screen-caption">
              <span>03 / EVENT DETAILS</span>
              <p>Find information about individual events.</p>
            </div>
          </article>

          <article className="bmsce-screen-card">
            <div className="bmsce-screen-image">
              <img
                src="/assets/hackatons.png"
                alt="BMSCE hackathons interface"
              />
            </div>
            <div className="bmsce-screen-caption">
              <span>04 / HACKATHONS</span>
              <p>Explore hackathons and technical activities.</p>
            </div>
          </article>

          <article className="bmsce-screen-card">
            <div className="bmsce-screen-image">
              <img
                src="/assets/utsav.png"
                alt="BMSCE Utsav event interface"
              />
            </div>
            <div className="bmsce-screen-caption">
              <span>05 / UTSAV</span>
              <p>Showcase college festivals and campus events.</p>
            </div>
          </article>
        </div>
      </section>


      
      {/* My Contribution */}
      <section className="case-study-section bmsce-contribution">
        <p className="section-label">MY CONTRIBUTION</p>

        <div className="bmsce-contribution-heading">
          <h2>Turning the concept into a usable interface.</h2>

          <p>
            I focused on building the frontend and shaping the
            interface, bringing the portal's layout and visual
            elements together into a consistent experience.
          </p>
        </div>

        <div className="bmsce-contribution-grid">
          <article className="bmsce-contribution-card">
            <span>01</span>
            <h3>STRUCTURE &amp; LAYOUT</h3>
            <p>
              Organizing page sections and content to make the
              portal straightforward to browse.
            </p>
          </article>

          <article className="bmsce-contribution-card">
            <span>02</span>
            <h3>UI IMPLEMENTATION</h3>
            <p>
              Translating the interface design into webpages
              using HTML and CSS.
            </p>
          </article>

          <article className="bmsce-contribution-card">
            <span>03</span>
            <h3>INTERACTIVE ELEMENTS</h3>
            <p>
              Using JavaScript to support the portal's
              interactive behaviour.
            </p>
          </article>

          <article className="bmsce-contribution-card">
            <span>04</span>
            <h3>VISUAL CONSISTENCY</h3>
            <p>
              Keeping the presentation of events and activities
              clear and consistent across the interface.
            </p>
          </article>
        </div>
      </section>


      {/* Technology */}
      <section className="case-study-section bmsce-technology">
        <p className="section-label">TECHNOLOGY</p>

        <div className="bmsce-technology-heading">
          <h2>The tools behind the portal.</h2>
          <p>
            The portal was built using frontend technologies to
            structure the pages, style the interface and support
            interactive elements.
          </p>
        </div>

        <div className="bmsce-technology-grid">
          <article className="bmsce-technology-card">
            <span>01</span>
            <h3>HTML</h3>
            <p>Structuring page content and interface elements.</p>
          </article>

          <article className="bmsce-technology-card">
            <span>02</span>
            <h3>CSS</h3>
            <p>Styling layouts, spacing, typography and visual elements.</p>
          </article>

          <article className="bmsce-technology-card">
            <span>03</span>
            <h3>JAVASCRIPT</h3>
            <p>Supporting interactive behaviour within the portal.</p>
          </article>
        </div>
      </section>

      
      {/* What I Learned */}
      <section className="case-study-section bmsce-learning">
        <p className="section-label">WHAT I LEARNED</p>

        <div className="bmsce-learning-heading">
          <h2>Building with the user in mind.</h2>

          <p>
            This project helped me practise frontend development
            and understand how layout, content structure and
            interaction contribute to a useful web experience.
          </p>
        </div>

        <div className="bmsce-learning-grid">
          <article className="bmsce-learning-card">
            <span>01</span>
            <h3>ORGANIZING INFORMATION</h3>
            <p>
              Presenting event information in a clear hierarchy
              helps users find what they need more easily.
            </p>
          </article>

          <article className="bmsce-learning-card">
            <span>02</span>
            <h3>FRONTEND DEVELOPMENT</h3>
            <p>
              Practising how HTML, CSS and JavaScript work
              together to create a functional interface.
            </p>
          </article>

          <article className="bmsce-learning-card">
            <span>03</span>
            <h3>DESIGNING FOR USABILITY</h3>
            <p>
              Thinking about navigation, consistency and
              readability when building a web experience.
            </p>
          </article>
        </div>
      </section>


      
      {/* Future Improvements */}
      <section className="case-study-section bmsce-future">
        <p className="section-label"> FUTURE IMPROVEMENTS</p>

        <div className="bmsce-future-heading">
          <h2>
            Taking the portal from a discovery platform to a
            complete event experience.
          </h2>

          <p>
            The current portal focuses on organizing and
            discovering college events. Future improvements
            could make the platform more connected, personalized
            and useful for students.
          </p>
        </div>

        <div className="bmsce-future-grid">
          <article className="bmsce-future-card">
            <span>01</span>
            <h3>ADMIN LOGIN</h3>
            <p>
              Allow authorized club members or administrators
              to create and manage event information.
            </p>
          </article>

          <article className="bmsce-future-card">
            <span>02</span>
            <h3>DATABASE INTEGRATION</h3>
            <p>
              Move from static data to a database for easier
              event management and updates.
            </p>
          </article>

          <article className="bmsce-future-card">
            <span>03</span>
            <h3>NOTIFICATIONS</h3>
            <p>
              Notify students about upcoming events, changes
              and important announcements.
            </p>
          </article>

          <article className="bmsce-future-card">
            <span>04</span>
            <h3>ADVANCED SEARCH &amp; FILTERS</h3>
            <p>
              Give students more ways to find events based on
              category, date, club and other preferences.
            </p>
          </article>
        </div>
      </section>
      {sectionsLoading && <p>Loading case-study sections...</p>}

{sectionsError && <p>{sectionsError}</p>}

{sections.map((section) => (
  <section className="dynamic-section" key={section.id}>
    <div className="case-study-content">
      {section.label && (
        <p className="section-label dynamic-section-label">
          {section.label.toUpperCase()}
        </p>
      )}

      {section.title && <h2>{section.title}</h2>}

      {section.body && (
        <p className="dynamic-section-description">
          {section.body}
        </p>
      )}

      {section.cards?.length > 0 && (
        <div className="future-grid">
          {section.cards.map((card, index) => (
            <div className="future-item" key={index}>
              <span>{card.number || String(index + 1).padStart(2, "0")}</span>
              <h3>{card.title}</h3>
              <p>{card.description}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  </section>
))}

{!blocksLoading && blocks.map((block) => renderCaseStudyBlock(block))}


      
      {/* Footer */}
      <footer className="case-study-footer bmsce-footer">
        <div className="footer-content">
          <p className="footer-label">BMSCE EVENTS PORTAL</p>
          <h2>Thanks for exploring the project.</h2>
          <a href="/#work" className="footer-link">
            ← BACK TO PORTFOLIO
          </a>
        </div>

        <div className="footer-bottom">
          <p>Designed &amp; built by Shreya.</p>
          <p>© 2026</p>
        </div>
      </footer>

    </main>
  )
}

export default BMSCECaseStudy
