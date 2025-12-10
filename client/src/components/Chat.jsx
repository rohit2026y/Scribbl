import React, { useState, useEffect, useRef } from 'react';

const Chat = ({ socket, roomId, user, className }) => {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const messagesEndRef = useRef(null);

    useEffect(() => {
        if (!socket) return;

        socket.on('chat-message', (data) => {
            setMessages((prev) => [...prev, data]);
        });

        return () => socket.off('chat-message');
    }, [socket]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const sendMessage = (e) => {
        e.preventDefault();
        if (input.trim() && socket) {
            const msgData = { roomId, message: input, sender: user.name };
            socket.emit('chat-message', msgData);
            setMessages((prev) => [...prev, msgData]);
            setInput('');
        }
    };

    return (
        <div className={`glass flex flex-col p-4 ${className} h-full`}>
            <h3 className="font-bold text-white mb-4">Chat</h3>
            <div className="flex-1 overflow-y-auto mb-4 space-y-2">
                {messages.map((msg, idx) => (
                    <div key={idx} className={`p-2 rounded-lg max-w-[80%] ${msg.sender === user.name ? 'bg-primary ml-auto' : 'bg-slate-700'}`}>
                        <p className="text-xs text-gray-300 font-bold mb-1">{msg.sender}</p>
                        <p className="text-white text-sm">{msg.text || msg.message}</p>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>
            <form onSubmit={sendMessage} className="flex gap-2">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    className="input-field py-1"
                    placeholder="Type a message..."
                />
                <button type="submit" className="bg-primary px-3 rounded-lg text-white">Send</button>
            </form>
        </div>
    );
};

export default Chat;
