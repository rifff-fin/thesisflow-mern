import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useSearchParams } from 'react-router-dom';
import io from 'socket.io-client';
import API from '../utils/api';
import { Card, Button, Badge, Alert } from '../components/ui';
import {
  FiMessageSquare,
  FiSend,
  FiUsers,
  FiUser,
  FiSearch,
  FiRefreshCw,
  FiCircle,
} from 'react-icons/fi';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const Chat = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [socket, setSocket] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Initialize socket and fetch data
  useEffect(() => {
    if (!user) return;

    // Initialize socket connection
    const newSocket = io(SOCKET_URL, {
      auth: {
        token: localStorage.getItem('token'),
      },
    });

    setSocket(newSocket);

    // Join user's personal room
    newSocket.emit('join_user_room', user._id);

    // Listen for new messages
    newSocket.on('new_message', (newMsg) => {
      setMessages((prev) => {
        // Avoid duplicates
        if (prev.find((m) => m._id === newMsg._id)) return prev;
        return [...prev, newMsg];
      });
      // Refresh conversations to update last message
      fetchConversations();
    });

    // Listen for typing indicators
    newSocket.on('user_typing', ({ senderId, isTyping }) => {
      setIsTyping(isTyping);
    });

    newSocket.on('user_typing_group', ({ userName, isTyping }) => {
      setIsTyping(isTyping ? `${userName} is typing...` : false);
    });

    fetchConversations();

    return () => {
      newSocket.disconnect();
    };
  }, [user]);

  // Handle userId from URL params
  useEffect(() => {
    const userId = searchParams.get('userId');
    if (userId && conversations.length > 0) {
      // Find existing conversation or create new one
      const existingConv = conversations.find(
        (c) => c.type === 'private' && c.id === userId
      );

      if (existingConv) {
        handleSelectConversation(existingConv);
      } else {
        // Fetch user details and create conversation
        fetchUserForNewChat(userId);
      }
    }
  }, [searchParams, conversations]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchUserForNewChat = async (userId) => {
    try {
      const response = await API.get(`/profile/${userId}`);
      const otherUser = response.data.data;
      const newConv = {
        id: otherUser._id,
        type: 'private',
        user: otherUser,
        lastMessage: null,
        unreadCount: 0,
      };
      setSelectedConversation(newConv);
      setMessages([]);
      // Add to conversations list if not exists
      setConversations((prev) => {
        if (prev.find((c) => c.id === otherUser._id)) return prev;
        return [newConv, ...prev];
      });
    } catch (error) {
      setMessage({
        type: 'error',
        text: 'Failed to start conversation with this user',
      });
      console.error('Error fetching user for chat:', error);
    }
  };

  const fetchConversations = async () => {
    try {
      const response = await API.get('/chat/conversations');
      setConversations(response.data.data || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching conversations:', error);
      setLoading(false);
    }
  };

  const fetchMessages = async (conversation) => {
    try {
      const endpoint =
        conversation.type === 'private'
          ? `/chat/private/${conversation.id}`
          : `/chat/group/${conversation.id}`;
      const response = await API.get(endpoint);
      setMessages(response.data.data || []);

      // Join group room if it's a group chat
      if (conversation.type === 'group' && socket) {
        socket.emit('join_group_room', conversation.id);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectConversation = (conversation) => {
    setSelectedConversation(conversation);
    setMessages([]);
    fetchMessages(conversation);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConversation) return;

    try {
      const payload = {
        conversationType: selectedConversation.type,
        content: newMessage.trim(),
      };

      if (selectedConversation.type === 'private') {
        payload.receiverId = selectedConversation.id;
      } else {
        payload.groupId = selectedConversation.id;
      }

      await API.post('/chat/send', payload);
      setNewMessage('');

      // Stop typing indicator
      stopTyping();
    } catch (error) {
      setMessage({
        type: 'error',
        text: 'Failed to send message',
      });
      console.error('Error sending message:', error);
    }
  };

  const handleTyping = () => {
    if (!socket || !selectedConversation) return;

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Send typing indicator
    if (selectedConversation.type === 'private') {
      socket.emit('typing', {
        senderId: user._id,
        receiverId: selectedConversation.id,
        isTyping: true,
      });
    } else {
      socket.emit('group_typing', {
        senderId: user._id,
        userName: user.name,
        groupId: selectedConversation.id,
        isTyping: true,
      });
    }

    // Auto-stop typing after 2 seconds
    typingTimeoutRef.current = setTimeout(() => {
      stopTyping();
    }, 2000);
  };

  const stopTyping = () => {
    if (!socket || !selectedConversation) return;

    if (selectedConversation.type === 'private') {
      socket.emit('typing', {
        receiverId: selectedConversation.id,
        isTyping: false,
      });
    } else {
      socket.emit('group_typing', {
        groupId: selectedConversation.id,
        isTyping: false,
      });
    }
  };

  const filteredConversations = conversations.filter((conv) => {
    const searchLower = searchQuery.toLowerCase();
    if (conv.type === 'private') {
      return conv.user?.name?.toLowerCase().includes(searchLower);
    } else {
      return conv.name?.toLowerCase().includes(searchLower);
    }
  });

  const getConversationName = (conv) => {
    return conv.type === 'private' ? conv.user?.name : conv.name;
  };

  const getConversationAvatar = (conv) => {
    if (conv.type === 'private') {
      return conv.user?.profilePicture || conv.user?.name?.charAt(0).toUpperCase();
    }
    return <FiUsers size={20} />;
  };

  const getLastMessagePreview = (conv) => {
    if (!conv.lastMessage) return 'Start a conversation';
    const maxLength = 40;
    const content = conv.lastMessage.content;
    if (conv.type === 'group' && conv.lastMessage.senderName) {
      const prefix = `${conv.lastMessage.senderName}: `;
      const truncated =
        prefix.length + content.length > maxLength
          ? content.substring(0, maxLength - prefix.length) + '...'
          : content;
      return prefix + truncated;
    }
    return content.length > maxLength ? content.substring(0, maxLength) + '...' : content;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <p className="text-gray-600">Loading messages...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Messages</h1>
          <p className="text-gray-600 mt-1">Chat with your team and supervisors</p>
        </div>
        <Button onClick={fetchConversations} icon={FiRefreshCw} variant="outline">
          Refresh
        </Button>
      </div>

      {message.text && (
        <Alert type={message.type} onClose={() => setMessage({ type: '', text: '' })}>
          {message.text}
        </Alert>
      )}

      {/* Chat Interface */}
      <div className="h-[calc(100vh-16rem)] bg-white rounded-lg shadow-lg overflow-hidden flex">
        {/* Conversations Sidebar */}
        <div className="w-80 border-r border-gray-200 flex flex-col bg-gray-50">
          {/* Sidebar Header */}
          <div className="p-4 border-b border-gray-200 bg-white">
            <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
              <FiMessageSquare className="text-blue-600" />
              Conversations
            </h2>
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              />
            </div>
          </div>

          {/* Conversations List */}
          <div className="flex-1 overflow-y-auto">
            {filteredConversations.length === 0 ? (
              <div className="p-8 text-center">
                <FiMessageSquare className="mx-auto text-gray-300 mb-3" size={48} />
                <p className="text-gray-500 text-sm">
                  {searchQuery ? 'No conversations found' : 'No conversations yet'}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/groups')}
                  className="mt-4"
                >
                  Join a Group
                </Button>
              </div>
            ) : (
              filteredConversations.map((conv) => (
                <div
                  key={conv.id}
                  onClick={() => handleSelectConversation(conv)}
                  className={`p-4 border-b border-gray-100 cursor-pointer transition-all hover:bg-white ${
                    selectedConversation?.id === conv.id ? 'bg-white border-l-4 border-l-blue-600' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="relative shrink-0">
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold ${
                          conv.type === 'group'
                            ? 'bg-gradient-to-br from-purple-400 to-purple-600'
                            : 'bg-gradient-to-br from-blue-400 to-blue-600'
                        }`}
                      >
                        {typeof getConversationAvatar(conv) === 'string' ? (
                          conv.user?.profilePicture ? (
                            <img
                              src={conv.user.profilePicture}
                              alt={conv.user.name}
                              className="w-full h-full rounded-full object-cover"
                            />
                          ) : (
                            getConversationAvatar(conv)
                          )
                        ) : (
                          getConversationAvatar(conv)
                        )}
                      </div>
                      {conv.type === 'private' && (
                        <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-semibold text-gray-900 truncate text-sm">
                          {getConversationName(conv)}
                        </h3>
                        {conv.lastMessage && (
                          <span className="text-xs text-gray-500 ml-2 shrink-0">
                            {new Date(conv.lastMessage.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-gray-600 truncate flex-1">
                          {getLastMessagePreview(conv)}
                        </p>
                        {conv.unreadCount > 0 && (
                          <Badge variant="primary" size="sm" className="ml-2 shrink-0">
                            {conv.unreadCount}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {selectedConversation ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-gray-200 bg-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold shrink-0 ${
                        selectedConversation.type === 'group'
                          ? 'bg-gradient-to-br from-purple-400 to-purple-600'
                          : 'bg-gradient-to-br from-blue-400 to-blue-600'
                      }`}
                    >
                      {selectedConversation.type === 'group' ? (
                        <FiUsers size={18} />
                      ) : selectedConversation.user?.profilePicture ? (
                        <img
                          src={selectedConversation.user.profilePicture}
                          alt={selectedConversation.user.name}
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        selectedConversation.user?.name?.charAt(0).toUpperCase()
                      )}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {getConversationName(selectedConversation)}
                      </h3>
                      <p className="text-xs text-gray-500 flex items-center gap-1">
                        {selectedConversation.type === 'group' ? (
                          <>
                            <FiUsers size={12} />
                            <span>{selectedConversation.memberCount} members</span>
                          </>
                        ) : (
                          <>
                            <FiCircle size={8} className="text-green-500 fill-current" />
                            <span>Online</span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
                <div className="space-y-4">
                  {messages.length === 0 ? (
                    <div className="text-center py-12">
                      <FiMessageSquare className="mx-auto text-gray-300 mb-3" size={48} />
                      <p className="text-gray-500 text-sm">No messages yet</p>
                      <p className="text-gray-400 text-xs mt-1">Start the conversation!</p>
                    </div>
                  ) : (
                    messages.map((msg) => {
                      const isOwnMessage = msg.sender._id === user._id;
                      return (
                        <div
                          key={msg._id}
                          className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`flex gap-2 max-w-[70%] ${
                              isOwnMessage ? 'flex-row-reverse' : ''
                            }`}
                          >
                            {!isOwnMessage && (
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white text-sm font-semibold shrink-0">
                                {msg.sender?.name?.charAt(0).toUpperCase()}
                              </div>
                            )}
                            <div>
                              {!isOwnMessage && selectedConversation.type === 'group' && (
                                <p className="text-xs text-gray-600 mb-1 px-3">
                                  {msg.sender?.name}
                                </p>
                              )}
                              <div
                                className={`rounded-2xl px-4 py-2 ${
                                  isOwnMessage
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-white text-gray-900 border border-gray-200'
                                }`}
                              >
                                <p className="text-sm break-words">{msg.content}</p>
                              </div>
                              <p
                                className={`text-xs text-gray-500 mt-1 px-3 ${
                                  isOwnMessage ? 'text-right' : ''
                                }`}
                              >
                                {new Date(msg.createdAt).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                  {isTyping && (
                    <div className="flex items-center gap-2 text-sm text-gray-500 italic px-3">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                        <div
                          className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                          style={{ animationDelay: '0.1s' }}
                        ></div>
                        <div
                          className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                          style={{ animationDelay: '0.2s' }}
                        ></div>
                      </div>
                      <span>{typeof isTyping === 'string' ? isTyping : 'Typing...'}</span>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              </div>

              {/* Message Input */}
              <div className="p-4 bg-white border-t border-gray-200">
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => {
                      setNewMessage(e.target.value);
                      if (e.target.value) handleTyping();
                    }}
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    autoFocus
                  />
                  <button
                    type="submit"
                    disabled={!newMessage.trim()}
                    className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors shrink-0"
                  >
                    <FiSend size={20} />
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center bg-gray-50">
              <div className="text-center">
                <FiMessageSquare className="mx-auto text-gray-300 mb-4" size={80} />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">
                  Select a conversation
                </h3>
                <p className="text-gray-500 text-sm">
                  Choose a chat from the sidebar to start messaging
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Chat;