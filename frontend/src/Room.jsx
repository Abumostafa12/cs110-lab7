import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

export default function Room() {
  const { roomId } = useParams();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [replyText, setReplyText] = useState('');
  const [replyId, setReplyId] = useState('');
  const [editId, setEditId] = useState('');
  const [editText, setEditText] = useState('');
  const [currentUser, setCurrentUser] = useState('');

  useEffect(() => {
    loadUser();
    loadMessages();
    const timer = setInterval(loadMessages, 3000);
    return () => clearInterval(timer);
  }, []);

  async function loadUser() {
    const response = await fetch('http://localhost:8080/me', { credentials: 'include' });
    const data = await response.json();
    if (data.username) setCurrentUser(data.username);
  }

  async function loadMessages() {
    const response = await fetch('http://localhost:8080/messages/' + roomId, { credentials: 'include' });
    const data = await response.json();
    if (Array.isArray(data)) setMessages(data);
    else setMessages([]);
  }

  async function sendMessage(event) {
    event.preventDefault();
    await fetch('http://localhost:8080/send-message', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roomId, text })
    });
    setText('');
    loadMessages();
  }

  async function sendReply(messageId) {
    await fetch('http://localhost:8080/reply/' + messageId, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: replyText })
    });
    setReplyText('');
    setReplyId('');
    loadMessages();
  }

  async function saveEdit(messageId) {
    await fetch('http://localhost:8080/message/' + messageId, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: editText })
    });
    setEditId('');
    setEditText('');
    loadMessages();
  }

  async function deleteMessage(messageId) {
    await fetch('http://localhost:8080/message/' + messageId, {
      method: 'DELETE',
      credentials: 'include'
    });
    loadMessages();
  }

  async function vote(messageId, direction) {
    await fetch('http://localhost:8080/message/' + messageId + '/vote', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ vote: direction })
    });
    loadMessages();
  }

  return (
    <div>
      <h1>Room {roomId}</h1>

      {messages.map((message) => (
        <div className="message" key={message._id}>
          <b>{message.username}</b>

          {editId === message._id ? (
            <div>
              <input value={editText} onChange={(e) => setEditText(e.target.value)} />
              <button onClick={() => saveEdit(message._id)}>Save</button>
              <button onClick={() => { setEditId(''); setEditText(''); }}>Cancel</button>
            </div>
          ) : (
            <p>{message.text}</p>
          )}

          {message.username === currentUser && editId !== message._id && (
            <div>
              <button onClick={() => { setEditId(message._id); setEditText(message.text); }}>
                Edit
              </button>
              <button onClick={() => deleteMessage(message._id)}>
                Delete
              </button>
            </div>
          )}

          <div style={{ margin: '8px 0' }}>
            <button
              onClick={() => vote(message._id, 'up')}
              style={{ backgroundColor: message.upvotes?.includes(currentUser) ? 'green' : 'gray', marginRight: '5px' }}>
              👍 {message.upvotes?.length || 0}
            </button>
            <button
              onClick={() => vote(message._id, 'down')}
              style={{ backgroundColor: message.downvotes?.includes(currentUser) ? 'red' : 'gray' }}>
              👎 {message.downvotes?.length || 0}
            </button>
          </div>

          {message.replies.map((reply, index) => (
            <div className="reply" key={index}>
              <b>{reply.username}</b>
              <p>{reply.text}</p>
            </div>
          ))}

          {replyId === message._id ? (
            <div>
              <input value={replyText} onChange={(e) => setReplyText(e.target.value)} />
              <button onClick={() => sendReply(message._id)}>Reply</button>
            </div>
          ) : (
            <button onClick={() => setReplyId(message._id)}>Reply</button>
          )}
        </div>
      ))}

      <form onSubmit={sendMessage}>
        <input value={text} onChange={(e) => setText(e.target.value)} />
        <button>Send</button>
      </form>
    </div>
  );
}