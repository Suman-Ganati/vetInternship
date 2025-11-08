import { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { socket, connectSocket, disconnectSocket } from '../utils/socket';
import axios from '../config/axios';
import toast from 'react-hot-toast';

const Chat = () => {
  const { id } = useParams(); // food listing ID
  const { user, token } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [chatId, setChatId] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (token) {
      connectSocket(token);
      setupChat();
    }

    return () => {
      disconnectSocket();
    };
  }, [token, id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const setupChat = async () => {
    try {
      const res = await axios.post('/api/chat', { foodListingId: id });
      setChatId(res.data.data._id);
      setMessages(res.data.data.messages);
      
      socket.emit('join-chat', res.data.data._id);
      
      socket.on('receive-message', (data) => {
        setMessages(prev => [...prev, data.message]);
      });
    } catch (error) {
      toast.error('Failed to load chat');
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !chatId) return;

    try {
      await axios.post('/api/chat/message', {
        chatId,
        content: newMessage
      });
      
      setNewMessage('');
    } catch (error) {
      toast.error('Failed to send message');
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  if (!chatId) return <div className="flex justify-center items-center h-screen">Loading chat...</div>;

  return (
    <div className="max-w-2xl mx-auto h-[calc(100vh-200px)] flex flex-col">
      <div className="card flex-1 flex flex-col p-0">
        <div className="p-4 border-b bg-primary-50 rounded-t-lg">
          <h2 className="font-bold">Chat</h2>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 ? (
            <p className="text-center text-gray-500">No messages yet. Start the conversation!</p>
          ) : (
            messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.sender._id === user.id ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-xs px-4 py-2 rounded-lg ${
                  msg.sender._id === user.id 
                    ? 'bg-primary-600 text-white' 
                    : 'bg-gray-200 text-gray-800'
                }`}>
                  <p className="text-sm">{msg.content}</p>
                  <p className={`text-xs mt-1 ${
                    msg.sender._id === user.id ? 'text-primary-100' : 'text-gray-500'
                  }`}>
                    {msg.sender.name}
                  </p>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 border-t flex gap-2">
          <input
            type="text"
            className="input-field flex-1"
            placeholder="Type your message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
          />
          <button onClick={sendMessage} className="btn-primary">
            Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chat;