// Elements
const searchInput = document.getElementById("search-input");
const searchContainer = document.getElementById("search-container");
const exportNotes = document.getElementById("export-notes");
const addNoteBtn = document.getElementById("add-note");
const notesContainer = document.getElementById("notes-container");
const noteContent = document.getElementById("note-content");

// Functions

function showNotes(searchTerm = "") {
  notesContainer.innerHTML = "";
  
  let notes = getNotes();
  
  if (searchTerm.trim()) {
    const term = searchTerm.toLowerCase();
    notes = notes.filter(note => 
      note.content.toLowerCase().includes(term)
    );
  }
    
  if (notes.length === 0) {
    const emptyState = createEmptyState();
    notesContainer.appendChild(emptyState);
    return;
  }
  
    notes.sort((a, b) => {
    if (a.fixed && !b.fixed) return -1;
    if (!a.fixed && b.fixed) return 1;
    return 0;
  });
  
  notes.forEach((note) => {
    const noteElement = createNote(note.id, note.content, note.fixed);
    notesContainer.appendChild(noteElement);
  });
}

function createEmptyState() {
  const emptyState = document.createElement("div");
  emptyState.classList.add("empty-state");
  
  const icon = document.createElement("i");
  icon.classList.add("bi", "bi-sticky");
  
  const message = document.createElement("p");
  message.textContent = "Ops, parece que você não anotou nada ainda";
  
  emptyState.appendChild(icon);
  emptyState.appendChild(message);
  
  return emptyState;
}

function addNote() {
  const content = noteContent.value.trim();
  
  if (!content) {
    return; 
  }

  const noteObject = {
    id: generateId(),
    content: content,
    fixed: false,
  };

  const notes = getNotes();
  notes.push(noteObject);
  saveNotes(notes);

  noteContent.value = "";
  showNotes(searchInput.value);
}

function generateId() {
  return Date.now() + Math.floor(Math.random() * 1000);
}

function createNote(id, content, fixed = false) {
  const element = document.createElement("div");
  element.classList.add("note");
  element.dataset.noteId = id;
  
  if (fixed) {
    element.classList.add("pinned");
  }

  const textarea = document.createElement("textarea");
  textarea.value = content;
  textarea.placeholder = "Insira sua nota aqui";
  element.appendChild(textarea);

  const pinBtn = document.createElement("i");
  pinBtn.classList.add("bi", fixed ? "bi-pin-fill" : "bi-pin");
  pinBtn.title = fixed ? "Desfixar nota" : "Fixar nota";
  element.appendChild(pinBtn);

  const deleteBtn = document.createElement("i");
  deleteBtn.classList.add("bi", "bi-x-lg");
  deleteBtn.title = "Excluir nota";
  element.appendChild(deleteBtn);

  const duplicateBtn = document.createElement("i");
  duplicateBtn.classList.add("bi", "bi-file-earmark-plus");
  duplicateBtn.title = "Duplicar nota";
  element.appendChild(duplicateBtn);

  textarea.addEventListener("input", () => {
    updateNote(id, textarea.value);
  });

  pinBtn.addEventListener("click", () => {
    toggleFixed(id);
  });

  deleteBtn.addEventListener("click", () => {
    deleteNote(id);
  });

  duplicateBtn.addEventListener("click", () => {
    duplicateNote(id);
  });

  return element;
}

function updateNote(id, content) {
  const notes = getNotes();
  const noteIndex = notes.findIndex(note => note.id === id);
  
  if (noteIndex !== -1) {
    notes[noteIndex].content = content;
    saveNotes(notes);
  }
}

function toggleFixed(id) {
  const notes = getNotes();
  const noteIndex = notes.findIndex(note => note.id === id);
  
  if (noteIndex !== -1) {
    notes[noteIndex].fixed = !notes[noteIndex].fixed;
    saveNotes(notes);
    showNotes(searchInput.value);
  }
}

function deleteNote(id) {
  if (confirm("Tem certeza que deseja excluir esta nota?")) {
    const notes = getNotes();
    const filteredNotes = notes.filter(note => note.id !== id);
    saveNotes(filteredNotes);
    showNotes(searchInput.value);
  }
}

function duplicateNote(id) {
  const notes = getNotes();
  const noteIndex = notes.findIndex(note => note.id === id);
  
  if (noteIndex !== -1) {
    const originalNote = notes[noteIndex];
    const duplicatedNote = {
      id: generateId(),
      content: originalNote.content,
      fixed: false, 
    };
    
    notes.push(duplicatedNote);
    saveNotes(notes);
    showNotes(searchInput.value);
  }
}

function exportToCSV() {
  const notes = getNotes();
  
  if (notes.length === 0) {
    alert("Não há notas para exportar!");
    return;
  }

  let csv = "ID,Conteúdo,Fixada\n";

  notes.forEach(note => {
    const content = note.content.replace(/"/g, '""'); 
    const fixed = note.fixed ? "Sim" : "Não";
    csv += `${note.id},"${content}",${fixed}\n`;
  });
  
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  
  link.setAttribute("href", url);
  link.setAttribute("download", `devnotes_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = "hidden";
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// localStorage

function getNotes() {
  const notes = JSON.parse(localStorage.getItem("notes") || "[]");
  return notes;
}

function saveNotes(notes) {
  localStorage.setItem("notes", JSON.stringify(notes));
}

// Events

addNoteBtn.addEventListener("click", () => addNote());

noteContent.addEventListener("keypress", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    addNote();
  }
});

searchInput.addEventListener("input", (e) => {
  showNotes(e.target.value);
});

exportNotes.addEventListener("click", () => {
  exportToCSV();
});

// Initialize

showNotes();