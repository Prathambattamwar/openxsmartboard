// ============================================================================
// OPENX SMARTBOARD — STICKY-NOTES
// Source fragment. app.js executes all fragments together in original order.
// ============================================================================
  // --- STICKY NOTE PROPAGATION FIX ---
  note.addEventListener('pointerdown', (e) => {
    e.stopPropagation(); // Prevents canvas from receiving the click
    if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'BUTTON') return;
    
    isDraggingNote = true;
    offsetX = e.clientX - note.offsetLeft;
    offsetY = e.clientY - note.offsetTop;
    note.setPointerCapture(e.pointerId);
  });

  note.addEventListener('pointermove', (e) => {
    if (!isDraggingNote) return;
    note.style.left = `${e.clientX - offsetX}px`;
    note.style.top = `${e.clientY - offsetY}px`;
  });

  note.addEventListener('pointerup', (e) => {
    isDraggingNote = false;
    try { note.releasePointerCapture(e.pointerId); } catch(err) {}
  });

  document.body.appendChild(note);
}

