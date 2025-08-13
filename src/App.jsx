import React, { useState, useRef, useEffect } from "react";

// Background image path
const backgroundImage = "https://static.vecteezy.com/system/resources/thumbnails/069/022/321/small/a-vintage-microphone-stands-prominently-against-a-pristine-white-background-photo.jpg";

export default function App() {
  const [isRecording, setIsRecording] = useState(false);
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const mediaRecorder = useRef(null);
  const audioChunks = useRef([]);

  // State to hold responsive styles
  const [styles, setStyles] = useState(getResponsiveStyles(window.innerWidth));

  // Track mounting animation for new notes (array of IDs)
  const [animatedNotes, setAnimatedNotes] = useState([]);

  // Update styles on window resize
  useEffect(() => {
    const handleResize = () => {
      setStyles(getResponsiveStyles(window.innerWidth));
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Animate newly added notes
  useEffect(() => {
    if (notes.length === 0) return;
    const newIds = notes
      .filter((note) => !animatedNotes.includes(note.id))
      .map((note) => note.id);
    if (newIds.length) {
      setAnimatedNotes((prev) => [...prev, ...newIds]);
      setTimeout(() => {
        setAnimatedNotes((prev) => prev.filter((id) => !newIds.includes(id)));
      }, 800); // match animation duration
    }
  }, [notes, animatedNotes]);

  const startRecording = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert("Your browser does not support audio recording.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream);
      mediaRecorder.current.start();
      setIsRecording(true);
      audioChunks.current = [];

      mediaRecorder.current.ondataavailable = (e) => {
        audioChunks.current.push(e.data);
      };

      mediaRecorder.current.onstop = () => {
        const blob = new Blob(audioChunks.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        const timestamp = new Date().toLocaleString();
        const newNote = {
          id: Date.now(),
          url,
          timestamp,
          blob,
          title: title.trim() || `Untitled - ${timestamp}`,
        };
        setNotes((prev) => [newNote, ...prev]);
        setTitle("");
      };
    } catch (err) {
      alert("Could not start recording: " + err.message);
    }
  };

  const stopRecording = () => {
    if (mediaRecorder.current) {
      mediaRecorder.current.stop();
      setIsRecording(false);
    }
  };

  const deleteNote = (id) => {
    setNotes((prev) => prev.filter((note) => note.id !== id));
  };

  const exportNote = (note) => {
    const a = document.createElement("a");
    a.href = note.url;
    a.download = `${note.title.replace(/\s+/g, "_")}.webm`;
    a.click();
  };

  const filteredNotes = notes.filter((note) =>
    note.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div
      style={{ ...styles.pageContainer, backgroundImage: `url(${backgroundImage})` }}
    >
      <div style={styles.overlay} />
      <div style={styles.container}>
        {/* Updated heading with glassy transparent mic icon */}
        <h1 style={styles.heading}>
          <span style={styles.micIconContainer}>
            <GlassyMicIcon />
          </span>
          Voice Note Organizer
        </h1>

        <div style={styles.inputContainer}>
          <input
            type="text"
            placeholder="Enter note title (optional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={styles.titleInput}
            disabled={isRecording}
          />
          <button
            onClick={isRecording ? stopRecording : startRecording}
            style={{
              ...styles.recordBtn,
              backgroundColor: isRecording ? "#c0392b" : "#27ae60",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "12px 20px",
              gap: 8,
            }}
            title={isRecording ? "Stop Recording" : "Start Recording"}
            aria-label={isRecording ? "Stop Recording" : "Start Recording"}
          >
            <MicIcon isRecording={isRecording} />
            {isRecording ? "Stop" : "Record"}
          </button>
        </div>

        <input
          type="text"
          placeholder="Search notes by title..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={styles.searchInput}
        />

        <h2 style={styles.subHeading}>Saved Notes</h2>
        {filteredNotes.length === 0 && (
          <p style={{ color: "#ddd" }}>
            {searchTerm ? "No notes found." : "No notes recorded yet."}
          </p>
        )}

        <ul style={styles.list}>
          {filteredNotes.map(({ id, url, timestamp, title }) => (
            <li
              key={id}
              style={{
                ...styles.listItem,
                animation: animatedNotes.includes(id)
                  ? "fadeSlideIn 0.8s ease forwards"
                  : "none",
                opacity: animatedNotes.includes(id) ? undefined : 1,
              }}
            >
              <div style={styles.noteHeader}>
                <strong>{title}</strong>
                <small>{timestamp}</small>
              </div>
              <audio controls src={url} style={styles.audioPlayer} />
              <div style={styles.noteActions}>
                <button
                  onClick={() => exportNote(notes.find((n) => n.id === id))}
                  style={styles.exportBtn}
                  onMouseDown={(e) => (e.currentTarget.style.transform = "scale(0.95)")}
                  onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
                >
                  Export
                </button>
                <button
                  onClick={() => deleteNote(id)}
                  style={styles.deleteBtn}
                  onMouseDown={(e) => (e.currentTarget.style.transform = "scale(0.95)")}
                  onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Keyframe animations and global styles */}
      <style>{`
        @keyframes fadeSlideIn {
          0% {
            opacity: 0;
            transform: translateY(20px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes pulse {
          0% {
            transform: scale(1);
            opacity: 1;
          }
          50% {
            transform: scale(1.15);
            opacity: 0.7;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
        @keyframes micFloat {
          0%, 100% {
            transform: translateY(0) rotate(0deg);
          }
          25% {
            transform: translateY(-8px) rotate(2deg);
          }
          75% {
            transform: translateY(-4px) rotate(-2deg);
          }
        }
        @keyframes shimmer {
          0% {
            background-position: -200% 0;
          }
          100% {
            background-position: 200% 0;
          }
        }

        input:focus {
          border-color: #3498db !important;
          box-shadow: 0 0 8px #3498dbaa !important;
          outline: none !important;
        }

        button:hover {
          filter: brightness(1.1);
        }

        button:focus {
          outline: 2px solid #2980b9;
          outline-offset: 2px;
        }

        button:active {
          transform: scale(0.95);
        }
      `}</style>
    </div>
  );
}

function GlassyMicIcon() {
  return (
    <svg
      width="48"
      height="48"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        filter: "drop-shadow(0 6px 20px rgba(0,0,0,0.6))",
        animation: "micFloat 3s infinite ease-in-out",
      }}
    >
      {/* Gradient definitions */}
      <defs>
        <linearGradient id="micGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: "#2c3e50", stopOpacity: 1 }} />
          <stop offset="30%" style={{ stopColor: "#34495e", stopOpacity: 1 }} />
          <stop offset="70%" style={{ stopColor: "#2c3e50", stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: "#1a252f", stopOpacity: 1 }} />
        </linearGradient>
        <linearGradient id="shimmerGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" style={{ stopColor: "rgba(255,255,255,0)", stopOpacity: 1 }} />
          <stop offset="50%" style={{ stopColor: "rgba(255,255,255,0.9)", stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: "rgba(255,255,255,0)", stopOpacity: 1 }} />
        </linearGradient>
        <filter id="innerShadow">
          <feOffset dx="0" dy="2"/>
          <feGaussianBlur stdDeviation="1" result="offset-blur"/>
          <feFlood floodColor="rgba(0,0,0,0.3)"/>
          <feComposite in2="offset-blur" operator="in"/>
        </filter>
      </defs>
      
      {/* Background shadow */}
      <g opacity="0.3">
        <path 
          d="M12 16a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3z" 
          fill="rgba(0,0,0,0.4)"
        />
        <path
          d="M19 13v1a7 7 0 0 1-14 0v-1"
          stroke="rgba(0,0,0,0.4)"
          strokeWidth="2"
          fill="none"
        />
        <line
          x1="12"
          y1="21"
          x2="12"
          y2="25"
          stroke="rgba(0,0,0,0.4)"
          strokeWidth="2"
        />
        <line
          x1="8"
          y1="25"
          x2="16"
          y2="25"
          stroke="rgba(0,0,0,0.4)"
          strokeWidth="2"
        />
      </g>

      {/* Main microphone body */}
      <path 
        d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3z" 
        fill="url(#micGradient)"
        stroke="rgba(255,255,255,0.3)"
        strokeWidth="0.5"
        filter="url(#innerShadow)"
      />
      
      {/* Microphone stand and base */}
      <path
        d="M19 11v1a7 7 0 0 1-14 0v-1"
        stroke="url(#micGradient)"
        strokeWidth="2.5"
        fill="none"
      />
      <line
        x1="12"
        y1="19"
        x2="12"
        y2="23"
        stroke="url(#micGradient)"
        strokeWidth="2.5"
      />
      <line
        x1="8"
        y1="23"
        x2="16"
        y2="23"
        stroke="url(#micGradient)"
        strokeWidth="2.5"
      />

      {/* Shimmer effect overlay */}
      <rect
        x="0"
        y="0"
        width="24"
        height="24"
        fill="url(#shimmerGradient)"
        opacity="0.4"
        style={{
          animation: "shimmer 3s infinite ease-in-out",
          backgroundSize: "200% 100%",
        }}
      />

      {/* Microphone details for realism */}
      <rect
        x="10"
        y="6"
        width="4"
        height="1"
        rx="0.5"
        fill="rgba(255,255,255,0.2)"
      />
      <rect
        x="10"
        y="8"
        width="4"
        height="0.5"
        rx="0.25"
        fill="rgba(255,255,255,0.15)"
      />
      
      {/* Highlight on top */}
      <ellipse
        cx="12"
        cy="6"
        rx="1.5"
        ry="0.8"
        fill="rgba(255,255,255,0.4)"
        opacity="0.8"
      />
    </svg>
  );
}

function MicIcon({ isRecording }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill={isRecording ? "#e74c3c" : "#2ecc71"}
      xmlns="http://www.w3.org/2000/svg"
      style={{
        animation: isRecording ? "pulse 1.5s infinite" : "none",
        transition: "fill 0.3s ease",
      }}
    >
      <path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3z" />
      <path
        d="M19 11v1a7 7 0 0 1-14 0v-1"
        stroke={isRecording ? "#e74c3c" : "#2ecc71"}
        strokeWidth="2"
        fill="none"
      />
      <line
        x1="12"
        y1="19"
        x2="12"
        y2="23"
        stroke={isRecording ? "#e74c3c" : "#2ecc71"}
        strokeWidth="2"
      />
      <line
        x1="8"
        y1="23"
        x2="16"
        y2="23"
        stroke={isRecording ? "#e74c3c" : "#2ecc71"}
        strokeWidth="2"
      />
    </svg>
  );
}

// Base styles
const baseStyles = {
  pageContainer: {
    minHeight: "100vh",
    backgroundPosition: "center left",
    backgroundRepeat: "no-repeat",
    backgroundSize: "cover",
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    position: "relative",
    padding: 20,
    width: "100vw",
    overflow: "hidden",
  },
  overlay: {
    position: "absolute",
    inset: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    zIndex: 0,
    borderRadius: 24,
  },
  container: {
    maxWidth: 700,
    width: "100%",
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    backdropFilter: "blur(20px)",
    borderRadius: 24,
    padding: 40,
    boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.2)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    textAlign: "center",
    position: "relative",
    zIndex: 1,
    margin: "0 20px 0 auto",
    animation: "fadeSlideIn 0.7s ease forwards",
  },
  heading: {
    marginBottom: 30,
    color: "#2c3e50",
    fontWeight: "800",
    fontSize: 38,
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    textAlign: "center",
    letterSpacing: "0.08em",
    position: "relative",
    userSelect: "none",
    textShadow: "0 2px 6px rgba(0,0,0,0.15)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 15,
  },
  micIconContainer: {
    display: "inline-block",
    position: "relative",
    borderRadius: "50%",
    padding: 10,
    background: "rgba(255,255,255,0.95)",
    backdropFilter: "blur(10px)",
    border: "2px solid rgba(44,62,80,0.2)",
    boxShadow: "0 8px 32px rgba(0,0,0,0.3), inset 0 2px 0 rgba(255,255,255,0.8)",
  },
  subHeading: {
    marginTop: 30,
    color: "#34495e",
  },
  inputContainer: {
    display: "flex",
    gap: 12,
    justifyContent: "center",
    flexWrap: "wrap",
    marginBottom: 20,
    alignItems: "center",
  },
  titleInput: {
    flexGrow: 1,
    minWidth: 220,
    padding: "10px 14px",
    fontSize: 16,
    borderRadius: 8,
    border: "1px solid rgba(255, 255, 255, 0.3)",
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    backdropFilter: "blur(10px)",
    color: "#2c3e50",
    transition: "border-color 0.3s, box-shadow 0.3s",
  },
  recordBtn: {
    backgroundColor: "#27ae60", // dynamically overridden
    color: "white",
    fontSize: 18,
    border: "none",
    borderRadius: 10,
    cursor: "pointer",
    minWidth: 120,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: "12px 20px",
    transition: "background-color 0.3s, transform 0.1s",
    boxShadow: "0 4px 10px rgba(39, 174, 96, 0.4)",
  },
  searchInput: {
    width: "100%",
    padding: "10px 16px",
    fontSize: 16,
    borderRadius: 10,
    border: "1.5px solid #bdc3c7",
    marginBottom: 20,
    outline: "none",
    transition: "border-color 0.3s, box-shadow 0.3s",
  },
  list: {
    listStyle: "none",
    padding: 0,
    maxHeight: 400,
    overflowY: "auto",
  },
  listItem: {
    margin: "18px 0",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    backdropFilter: "blur(10px)",
    borderRadius: 14,
    padding: 20,
    boxShadow: "0 4px 16px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.3)",
    border: "1px solid rgba(255, 255, 255, 0.15)",
    opacity: 0, // start hidden for animation
  },
  noteHeader: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: 12,
    flexWrap: "wrap",
    gap: 10,
    fontSize: 14,
    color: "#2c3e50",
  },
  audioPlayer: {
    width: "100%",
    outline: "none",
    borderRadius: 8,
  },
  noteActions: {
    marginTop: 12,
    display: "flex",
    justifyContent: "flex-end",
    gap: 14,
  },
  exportBtn: {
    backgroundColor: "#2980b9",
    color: "white",
    border: "none",
    padding: "8px 18px",
    borderRadius: 12,
    cursor: "pointer",
    fontSize: 15,
    transition: "background-color 0.3s, transform 0.1s",
    boxShadow: "0 3px 8px rgba(41, 128, 185, 0.4)",
  },
  deleteBtn: {
    backgroundColor: "#e74c3c",
    color: "white",
    border: "none",
    padding: "8px 18px",
    borderRadius: 12,
    cursor: "pointer",
    fontSize: 15,
    transition: "background-color 0.3s, transform 0.1s",
    boxShadow: "0 3px 8px rgba(231, 76, 60, 0.4)",
  },
};

// Responsive styles function
function getResponsiveStyles(width) {
  if (width <= 480) {
    // small phones
    return {
      pageContainer: {
        ...baseStyles.pageContainer,
        padding: 10,
        justifyContent: "center",
      },
      overlay: {
        ...baseStyles.overlay,
        borderRadius: 16,
        boxSizing: "border-box",
      },
      container: {
        ...baseStyles.container,
        padding: 20,
        maxWidth: "90vw",
        borderRadius: 16,
        boxSizing: "border-box",
        margin: "20px auto",
        boxShadow: "0 8px 30px rgba(0,0,0,0.3)",
      },
      heading: {
        ...baseStyles.heading,
        fontSize: 24,
        marginBottom: 20,
        flexDirection: "column",
        gap: 10,
      },
      micIconContainer: {
        ...baseStyles.micIconContainer,
      },
      inputContainer: {
        ...baseStyles.inputContainer,
        flexDirection: "column",
        gap: 10,
      },
      titleInput: {
        ...baseStyles.titleInput,
        minWidth: "100%",
        boxSizing: "border-box",
      },
      recordBtn: {
        ...baseStyles.recordBtn,
        minWidth: "100%",
      },
      searchInput: {
        ...baseStyles.searchInput,
        fontSize: 14,
        boxSizing: "border-box",
      },
      listItem: {
        ...baseStyles.listItem,
        padding: 15,
      },
      noteActions: {
        ...baseStyles.noteActions,
        justifyContent: "center",
      },
    };
  } else if (width <= 768) {
    // tablets / small screens
    return {
      pageContainer: {
        ...baseStyles.pageContainer,
        padding: 15,
      },
      overlay: {
        ...baseStyles.overlay,
        borderRadius: 20,
        boxSizing: "border-box",
      },
      container: {
        ...baseStyles.container,
        padding: 30,
        maxWidth: 500,
        borderRadius: 20,
        boxSizing: "border-box",
        margin: "30px auto",
      },
      heading: {
        ...baseStyles.heading,
        fontSize: 30,
        marginBottom: 25,
        gap: 12,
      },
      micIconContainer: {
        ...baseStyles.micIconContainer,
      },
      inputContainer: {
        ...baseStyles.inputContainer,
        gap: 10,
      },
      titleInput: {
        ...baseStyles.titleInput,
        minWidth: 200,
        boxSizing: "border-box",
      },
      recordBtn: {
        ...baseStyles.recordBtn,
        minWidth: 140,
      },
      searchInput: {
        ...baseStyles.searchInput,
        fontSize: 15,
        boxSizing: "border-box",
      },
      listItem: {
        ...baseStyles.listItem,
        padding: 18,
      },
      noteActions: {
        ...baseStyles.noteActions,
        gap: 12,
      },
    };
  }
  // Default desktop styles
  return {
    ...baseStyles,
    container: {
      ...baseStyles.container,
      boxSizing: "border-box",
      margin: "40px auto",
    },
    overlay: {
      ...baseStyles.overlay,
      boxSizing: "border-box",
    },
  };
}