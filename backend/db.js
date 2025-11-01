let idCounter = 0;

const notes = [
    { id: 1, title: 'Note 1', tag: 'Идеи', updatedAt: new Date().toISOString().split('T')[0] },
    { id: 2, title: 'Note 2', tag: 'Работа', updatedAt: new Date().toISOString().split('T')[0] },
    { id: 3, title: 'Note 3', tag: 'Личное', updatedAt: new Date().toISOString().split('T')[0] }
];

function initMaxId() {
    for (let note of notes) {
        if (note.id >= idCounter) idCounter = note.id;
    }
    idCounter++;
}

export function createNote(dto) {
    const newNote = {
        id: idCounter++,
        title: dto.title,
        tag: dto.tag, // строка
        updatedAt: new Date().toISOString().split('T')[0] // YYYY-MM-DD
    };
    notes.push(newNote);
    return newNote;
}

export function deleteNote(id) {
    const numericId = Number(id);
    if (Number.isNaN(numericId)) return false;
    const idx = notes.findIndex(note => note.id === numericId);
    if (idx === -1) return false;
    notes.splice(idx, 1);
    return true;
}

export function getAllNotes() {
    return notes;
}

initMaxId();
export { initMaxId };