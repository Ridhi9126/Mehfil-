import React, { useState, useRef, useEffect } from 'react';
import { Send, Smile, Paperclip, Mic, Image } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import '../../styles/components/chat.css';

function MessageInput({ onSendMessage, disabled = false, conversationId }) {
    const { showError } = useApp();
    const [message, setMessage] = useState('');
    const [isRecording, setIsRecording] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    const textareaRef = useRef(null);
    const fileInputRef = useRef(null);

    // Auto-resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
        }
    }, [message]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!message.trim() || disabled) return;

        try {
            await onSendMessage(message.trim());
            setMessage('');
            // Reset textarea height
            if (textareaRef.current) {
                textareaRef.current.style.height = 'auto';
            }
        } catch (error) {
            showError('Failed to send message');
            console.error('Send message error:', error);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Validate file type and size
        const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'];
        const maxSize = 10 * 1024 * 1024; // 10MB

        if (!validTypes.includes(file.type)) {
            showError('Please select a valid file type (JPEG, PNG, GIF, or PDF)');
            return;
        }

        if (file.size > maxSize) {
            showError('File size must be less than 10MB');
            return;
        }

        // Handle file upload (would integrate with backend)
        console.log('File selected:', file.name);
        // In a real app, you'd upload the file and send the URL
        showError('File upload feature coming soon!');
        
        // Reset file input
        e.target.value = '';
    };

    const handleEmojiSelect = (emoji) => {
        setMessage(prev => prev + emoji);
        textareaRef.current?.focus();
    };

    const startRecording = () => {
        // Voice recording implementation would go here
        setIsRecording(true);
        showError('Voice recording feature coming soon!');
        setTimeout(() => setIsRecording(false), 3000); // Simulate recording
    };

    const stopRecording = () => {
        setIsRecording(false);
        // Process recorded audio
    };

    const quickReactions = ['👍', '❤️', '😂', '😮', '😢', '🙏'];

    return (
        <div className="message-input-container">
            {/* Quick Reactions Bar */}
            {message.length === 0 && (
                <div className="quick-reactions">
                    {quickReactions.map((reaction, index) => (
                        <button
                            key={index}
                            className="reaction-btn"
                            onClick={() => handleEmojiSelect(reaction)}
                            type="button"
                            title={`Add ${reaction}`}
                        >
                            {reaction}
                        </button>
                    ))}
                </div>
            )}

            <form onSubmit={handleSubmit} className="message-input-form">
                {/* Attachment Button */}
                <div className="input-actions left">
                    <button
                        type="button"
                        className="action-btn attachment-btn"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={disabled}
                        title="Attach file"
                    >
                        <Paperclip size={20} />
                    </button>

                    <button
                        type="button"
                        className="action-btn media-btn"
                        onClick={() => {/* Open media picker */}}
                        disabled={disabled}
                        title="Add media"
                    >
                        <Image size={20} />
                    </button>

                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileSelect}
                        accept="image/*,application/pdf"
                        style={{ display: 'none' }}
                    />
                </div>

                {/* Message Input */}
                <div className={`message-input-wrapper ${isFocused ? 'focused' : ''}`}>
                    <textarea
                        ref={textareaRef}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        onKeyPress={handleKeyPress}
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => setIsFocused(false)}
                        placeholder="Type a message..."
                        disabled={disabled}
                        rows={1}
                        maxLength={1000}
                        className="message-textarea"
                    />

                    {/* Character Counter */}
                    {message.length > 0 && (
                        <div className="character-counter">
                            {message.length}/1000
                        </div>
                    )}
                </div>

                {/* Right-side Actions */}
                <div className="input-actions right">
                    {/* Emoji Picker */}
                    {message.length > 0 && (
                        <button
                            type="button"
                            className="action-btn emoji-btn"
                            onClick={() => handleEmojiSelect('😊')}
                            disabled={disabled}
                            title="Add emoji"
                        >
                            <Smile size={20} />
                        </button>
                    )}

                    {/* Voice Recording */}
                    <button
                        type="button"
                        className={`action-btn voice-btn ${isRecording ? 'recording' : ''}`}
                        onClick={isRecording ? stopRecording : startRecording}
                        disabled={disabled}
                        title={isRecording ? 'Stop recording' : 'Voice message'}
                    >
                        <Mic size={20} />
                        {isRecording && <div className="recording-indicator"></div>}
                    </button>

                    {/* Send Button */}
                    <button
                        type="submit"
                        className="send-button"
                        disabled={!message.trim() || disabled}
                        title="Send message"
                    >
                        <Send size={20} />
                    </button>
                </div>
            </form>

            {/* Typing Indicator (would come from props) */}
            {/* {isTyping && (
                <div className="typing-indicator">
                    <span>User is typing...</span>
                </div>
            )} */}

            {/* Feature Tips */}
            <div className="input-tips">
                <small>
                    Press <kbd>Enter</kbd> to send, <kbd>Shift + Enter</kbd> for new line
                </small>
            </div>
        </div>
    );
}

export default MessageInput;