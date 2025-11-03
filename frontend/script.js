const API_URL = 'http://127.0.0.1:3000/notes';
const newNoteBtn = document.getElementById('newNoteBtn');
const noteForm = document.getElementById('noteForm');
const saveNoteBtn = document.getElementById('saveNoteBtn');
const notesList = document.getElementById('notesList');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const tagButtons = document.querySelectorAll('#tags li');

let notes = [];

async function fetchNotes() {
  try {
    const res = await fetch(API_URL, { method: 'GET' });
    if (!res.ok) throw new Error('Что-то пошло не так:');
    const data = await res.json();
    return data;
  } catch (error) {
    console.error('Ошибка при получении заметок:', error);
    return [];
  }
}

function renderNotes(filterTag = 'Все', searchQuery = '') {
  notesList.innerHTML = '';
  notes
    .filter(note => filterTag === 'Все' || note.tag === filterTag)
    .filter(note => note.title.toLowerCase().includes(searchQuery.toLowerCase()))
    .forEach(note => {
      const div = document.createElement('div');
      div.className = 'note';
      div.innerHTML = `
        <h3>${note.title}<span class="tag">${note.tag}</span></h3>
        <small>${note.updatedAt}</small>
        <button class="delete-btn" data-id="${note.id}">Удалить</button>`;
      notesList.appendChild(div);
    });

    document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', async e => {
      const id = Number(e.target.dataset.id);
      try {
      const res = await fetch(API_URL, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (!res.ok) {
        console.log('Не удалось удалить заметку');
        return;
      }
      const idx = notes.findIndex(i => i.id === id)
      notes.splice(idx, 1);
      renderNotes(getActiveTag(), searchInput.value);
    } catch (error) {
      console.log('Ошибка при удалении заметки:', error);
      }
    });
  });
}

newNoteBtn.addEventListener('click', () => {
  noteForm.style.display = noteForm.style.display === 'block' ? 'none' : 'block';
});

fetchNotes() 
  .then(data => {
    notes = data.map(note => ({
      id: note.id,
      title: note.title || '',
      updatedAt: note.updatedAt || new Date().toISOString().split('T')[0],
      tag: note.tag
    }));
    renderNotes(getActiveTag(), searchInput.value);
  })
  .catch(error => console.error('Ошибка при получении заметок:', error));

// Добавление новой заметки на сервер
saveNoteBtn.addEventListener('click', async () => {
  const title = document.getElementById('noteTitle').value.trim();
  const tag = document.getElementById('noteTag').value;

  if (!title) {
    alert('Введите текст заметки');
    return;
  }

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, tag })
    });

    if (!res.ok) throw new Error('Ошибка при добавлении заметки');
    const newNote = await res.json();

    notes.push({
      id: newNote.id,
      title: newNote.title,
      updatedAt: newNote.updatedAt,
      tag: newNote.tag
    });

    renderNotes(getActiveTag(), searchInput.value);

    document.getElementById('noteTitle').value = '';
    noteForm.style.display = 'none';
  } catch (error) {
    console.error('Ошибка при сохранении заметки:', error);
    alert('Не удалось сохранить заметку');
  }
});

// Поиск заметок
searchBtn.addEventListener('click', () => {
  renderNotes(getActiveTag(), searchInput.value);
});

searchInput.addEventListener('keyup', () => {
  renderNotes(getActiveTag(), searchInput.value);
});

// Фильтрация по тегам
tagButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    tagButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderNotes(getActiveTag(), searchInput.value);
  });
});

function getActiveTag() {
  const el = document.querySelector('#tags li.active');
  return el ? el.dataset.tag : 'Все';
}

renderNotes();