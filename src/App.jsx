import React, { useState, useEffect, useRef } from "react";
import {
  FiMapPin,
  FiEdit,
  FiCopy,
  FiArchive,
  FiTrash2,
  FiRotateCcw,
  FiGrid,
  FiList,
  FiImage,
  FiPlusCircle,
  FiSearch,
  FiX
} from "react-icons/fi";
import "./Notes.css"
const App = () => {
  // STATES
  const [notes, setNotes] = useState(() => {
    const saved = localStorage.getItem("advanced-notes");
    return saved ? JSON.parse(saved) : [];
  });

  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const [view, setView] = useState("grid");
  const [showArchive, setShowArchive] = useState(false);
  const [color, setColor] = useState("#fdfdfd");
  const [image, setImage] = useState(null);

  const [editNote, setEditNote] = useState(null); // modal editing

  const inputRef = useRef();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    localStorage.setItem("advanced-notes", JSON.stringify(notes));
  }, [notes]);

  // ADD NEW NOTE
  const addNote = () => {
    if (text.trim() === "") return;

    const newNote = {
      id: Date.now(),
      text,
      image,
      color,
      pinned: false,
      archived: false,
      timestamp: new Date().toLocaleString(),
    };

    setNotes([newNote, ...notes]);
    setText("");
    setImage(null);
  };

  // UPLOAD IMAGE
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => setImage(reader.result);
    reader.readAsDataURL(file);
  };

  // PIN NOTE
  const togglePin = (id) => {
    setNotes(
      notes.map((n) =>
        n.id === id ? { ...n, pinned: !n.pinned } : n
      )
    );
  };

  // ARCHIVE NOTE
  const toggleArchive = (id) => {
    setNotes(
      notes.map((n) =>
        n.id === id ? { ...n, archived: !n.archived } : n
      )
    );
  };

  // DELETE NOTE
  const deleteNote = (id) => {
    setNotes(notes.filter((n) => n.id !== id));
  };

  // COPY NOTE
  const copyNote = (text) => {
    navigator.clipboard.writeText(text);
  };

  // FILTER NOTES
  const filtered = notes.filter((n) =>
    n.text.toLowerCase().includes(search.toLowerCase())
  );

  const visibleNotes = filtered.filter((n) =>
    showArchive ? n.archived : !n.archived
  );

  // SORT (pin first)
  const sortedNotes = [
    ...visibleNotes.filter((n) => n.pinned),
    ...visibleNotes.filter((n) => !n.pinned),
  ];

  return (
    <div className="app-advanced">

      {/* TOP BAR */}
      <div className="topbar">
        <div className="topbar-left">
          <h1>Notes</h1>
          <p className="subtitle">Advanced Apple-style UI</p>
        </div>

        <div className="top-controls">

          {/* VIEW TOGGLE */}
          <div className="view-toggle">
            <button
              className={view === "grid" ? "active" : ""}
              onClick={() => setView("grid")}
            >
              <FiGrid size={18} />
            </button>
            <button
              className={view === "list" ? "active" : ""}
              onClick={() => setView("list")}
            >
              <FiList size={18} />
            </button>
          </div>

          {/* ARCHIVE TOGGLE */}
          <div
            className="archive-toggle"
            onClick={() => setShowArchive(!showArchive)}
          >
            <FiArchive size={16} />
            <span className="archive-label">
              {showArchive ? "Showing Archived" : "Show Archive"}
            </span>
          </div>
        </div>
      </div>

      {/* COMPOSE AREA */}
      <div className="compose">
        <div className="left">
          <div className="compose-top">
            <div className="compose-input-wrap">
              <FiSearch className="search-icon" />
              <input
                ref={inputRef}
                className="compose-input"
                placeholder="Write a note..."
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </div>

            {/* COLOR PICKER + IMAGE + ADD */}
            <div className="compose-actions">
              <div className="colors">
                {["#ffffff", "#fff7d4", "#e5f3ff", "#fde2e4"].map((c) => (
                  <div
                    key={c}
                    className={`color-btn ${color === c ? "sel" : ""}`}
                    style={{ background: c }}
                    onClick={() => setColor(c)}
                  />
                ))}
              </div>

              <div className="file-and-add">
                <label className="upload-btn">
                  <FiImage size={16} />
                  <input type="file" accept="image/*" onChange={handleImageUpload} />
                </label>

                <button className="btn-add" onClick={addNote}>
                  <FiPlusCircle size={17} /> Add
                </button>
              </div>
            </div>

            {/* IMAGE PREVIEW */}
            {image && (
              <div className="preview">
                <img src={image} alt="preview" />
                <div className="remove-img" onClick={() => setImage(null)}>
                  <FiX size={14} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT FILTERS */}
        <div className="right filters">
          <input
            type="text"
            className="search"
            placeholder="Search notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* NOTES AREA */}
      <h3 className="section-title">
        {showArchive ? "Archived Notes" : "Your Notes"}
      </h3>

      <div className={`notes-area ${view}`}>
        <div className="notes-list">
          {sortedNotes.length === 0 ? (
            <div className="empty">No notes found</div>
          ) : (
            sortedNotes.map((note) => (
              <div
                key={note.id}
                className={`note ${note.pinned ? "pinned" : ""} ${note.archived ? "archived" : ""
                  }`}
                style={{ background: note.color }}
              >
                {note.image && (
                  <div className="note-image">
                    <img src={note.image} alt="" />
                  </div>
                )}

                <div className="note-text">{note.text}</div>

                <div className="note-meta">{note.timestamp}</div>

                <div className="note-actions">
                  <button onClick={() => togglePin(note.id)}>
                    <FiMapPin size={16} />
                  </button>
                  <button onClick={() => setEditNote(note)}>
                    <FiEdit size={16} />
                  </button>
                  <button onClick={() => copyNote(note.text)}>
                    <FiCopy size={16} />
                  </button>
                  <button onClick={() => toggleArchive(note.id)}>
                    <FiArchive size={16} />
                  </button>
                  <button onClick={() => deleteNote(note.id)}>
                    <FiTrash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* EDIT MODAL */}
      {editNote && (
        <EditModal
          note={editNote}
          setEditNote={setEditNote}
          setNotes={setNotes}
        />
      )}
    </div>
  );
};

// ------------ MODAL COMPONENT ------------
const EditModal = ({ note, setEditNote, setNotes }) => {
  const [text, setText] = useState(note.text);

  const save = () => {
    setNotes((prev) =>
      prev.map((n) => (n.id === note.id ? { ...n, text } : n))
    );
    setEditNote(null);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <div className="modal-header">
          <h3>Edit Note</h3>
          <FiX size={20} onClick={() => setEditNote(null)} />
        </div>

        <textarea value={text} onChange={(e) => setText(e.target.value)} />

        <div className="modal-actions">
          <button className="btn ghost" onClick={() => setEditNote(null)}>
            Cancel
          </button>
          <button className="btn save" onClick={save}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;
