import React, { useEffect, useRef, useState } from "react";
import { FiX, FiImage } from "react-icons/fi";

export default function EditModal({ note, onClose, onSave, onAutoSave, colorOptions }) {
  const [text, setText] = useState(note.text || "");
  const [color, setColor] = useState(note.color || (colorOptions ? colorOptions[0].id : "yellow"));
  const [imagePreview, setImagePreview] = useState(note.image || null);
  const [charCount, setCharCount] = useState((note.text || "").length);
  const fileRef = useRef(null);
  const ref = useRef(null);

  useEffect(() => {
    ref.current?.focus();
    setCharCount((note.text || "").length);
  }, [note]);

  useEffect(() => {
    setCharCount(text.length);
  }, [text]);

  // Auto-save every 1000ms while typing / changing color / image
  useEffect(() => {
    const id = setInterval(() => {
      onAutoSave && onAutoSave({ text, color, image: imagePreview });
    }, 1000);
    return () => clearInterval(id);
  }, [text, color, imagePreview, onAutoSave]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleFile = (file) => {
    if (!file) {
      setImagePreview(null);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    onSave({ text: text.trim(), color, image: imagePreview });
    onClose();
  };

  return (
    <div className="modal-overlay" onMouseDown={onClose}>
      <div className="modal-card" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Edit Note</h3>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <FiX />
          </button>
        </div>

        <textarea
          ref={ref}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Edit your note..."
        />

        <div className="modal-row">
          <div className="modal-colors">
            {colorOptions.map((c) => (
              <button
                key={c.id}
                className={`color-btn ${color === c.id ? "sel" : ""}`}
                style={{ background: c.hex }}
                onClick={() => setColor(c.id)}
                title={c.label}
              />
            ))}
          </div>

          <div className="modal-file">
            <label className="upload-mini" title="Upload image">
              <FiImage />
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
            </label>

            {imagePreview && (
              <div className="img-thumb">
                <img src={imagePreview} alt="thumb" />
                <button
                  onClick={() => {
                    setImagePreview(null);
                    if (fileRef.current) fileRef.current.value = "";
                  }}
                  aria-label="Remove image"
                >
                  ✖
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="modal-meta">
          <span className="chars">{charCount} chars</span>
          <span className="updated">Last saved: {new Date(note.updatedAt || note.createdAt).toLocaleString()}</span>
        </div>

        <div className="modal-actions">
          <button className="btn ghost" onClick={onClose}>Close</button>
          <button className="btn save" onClick={handleSave} disabled={!text.trim() && !imagePreview}>Save</button>
        </div>
      </div>
    </div>
  );
}
