import { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import api from '../services/api';

const ChatPage = () => {
  const { chatId } = useParams();
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [typing, setTyping] = useState(false);
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    api.get('/chats').then(({ data }) => setChats(data.chats)).catch(console.error);

    const token = localStorage.getItem('accessToken');
    socketRef.current = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
      auth: { token },
    });

    socketRef.current.on('new_message', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    socketRef.current.on('user_typing', () => setTyping(true));
    socketRef.current.on('user_stop_typing', () => setTyping(false));

    return () => socketRef.current?.disconnect();
  }, []);

  useEffect(() => {
    if (chatId) {
      api.get(`/chats/${chatId}`).then(({ data }) => {
        setActiveChat(data.chat);
        setMessages(data.messages);
        socketRef.current?.emit('join_chat', chatId);
      }).catch(console.error);
    }
  }, [chatId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !chatId) return;
    try {
      await api.post(`/chats/${chatId}/messages`, { content: newMessage });
      setNewMessage('');
      socketRef.current?.emit('stop_typing', { chatId });
    } catch (err) {
      console.error(err);
    }
  };

  const handleTyping = () => {
    socketRef.current?.emit('typing', { chatId });
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] card overflow-hidden">
      <div className="w-full sm:w-80 border-r border-gray-200 dark:border-dark-border overflow-y-auto">
        <div className="p-4 border-b border-gray-200 dark:border-dark-border">
          <h2 className="font-semibold">Messages</h2>
        </div>
        {chats.map((chat) => (
          <a
            key={chat._id}
            href={`/chat/${chat._id}`}
            className={`block p-4 border-b border-gray-100 dark:border-dark-border hover:bg-gray-50 dark:hover:bg-dark-bg ${chatId === chat._id ? 'bg-primary-50 dark:bg-primary-900/20' : ''}`}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center font-medium">
                {chat.participants?.find((p) => p._id !== chat.participants[0]?._id)?.name?.charAt(0) || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">
                  {chat.participants?.map((p) => p.name).join(', ')}
                </p>
                <p className="text-xs text-gray-500 truncate">{chat.foundItem?.publicDescription}</p>
              </div>
            </div>
          </a>
        ))}
        {chats.length === 0 && <p className="text-center text-gray-500 text-sm p-8">No conversations yet</p>}
      </div>

      <div className="flex-1 flex flex-col hidden sm:flex">
        {activeChat ? (
          <>
            <div className="p-4 border-b border-gray-200 dark:border-dark-border">
              <h3 className="font-semibold">{activeChat.participants?.map((p) => p.name).join(' & ')}</h3>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg) => (
                <div key={msg._id} className={`flex ${msg.sender?._id === activeChat.participants[0]?._id ? '' : 'justify-end'}`}>
                  <div className={`rounded-2xl p-3 text-sm max-w-[70%] ${
                    msg.sender?._id !== activeChat.participants[0]?._id
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 dark:bg-dark-bg'
                  }`}>
                    {msg.content}
                    {msg.attachments?.map((a, i) => (
                      <img key={i} src={a.url} alt="" className="mt-2 rounded-lg max-w-full" />
                    ))}
                  </div>
                </div>
              ))}
              {typing && <p className="text-xs text-gray-500">Typing...</p>}
              <div ref={messagesEndRef} />
            </div>
            <form onSubmit={sendMessage} className="p-4 border-t border-gray-200 dark:border-dark-border flex gap-2">
              <input
                value={newMessage}
                onChange={(e) => { setNewMessage(e.target.value); handleTyping(); }}
                className="input-field flex-1"
                placeholder="Type a message..."
              />
              <button type="submit" className="btn-primary px-6">Send</button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            Select a conversation
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatPage;
