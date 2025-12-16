// Основной JavaScript файл для Telegram клона - ИСПРАВЛЕННАЯ ВЕРСИЯ

// Состояние приложения
const appState = {
    currentChatId: 1,
    messageIdCounter: 100,
    isSearchVisible: false,
    isMobileView: window.innerWidth <= 768,
    theme: 'dark',
    emojiPanelVisible: false,
    currentEmojiCategory: 'recent',
    selectedContacts: new Set(),
    selectedMembers: new Set(),
    currentTab: 'chats',
    uiScale: 100,
    activeContextMenu: null,
    isProcessingCall: false,
    isRecording: false
};

// DOM элементы
const elements = {
    sidebar: document.getElementById('sidebar'),
    chatArea: document.getElementById('chat-area'),
    chatsList: document.getElementById('chats-list'),
    messagesContainer: document.getElementById('messages-container'),
    messageInput: document.getElementById('message-input'),
    sendButton: document.getElementById('send-button'),
    currentChatName: document.getElementById('current-chat-name'),
    currentChatStatus: document.getElementById('current-chat-status'),
    currentChatAvatar: document.getElementById('current-chat-avatar'),
    backBtn: document.getElementById('back-btn'),
    menuToggle: document.getElementById('menu-toggle'),
    tabBtns: document.querySelectorAll('.tab-btn'),
    searchInput: document.getElementById('search-input'),
    userAvatar: document.getElementById('user-avatar'),
    userName: document.getElementById('user-name'),
    userStatus: document.getElementById('user-status'),
    emojiBtn: document.getElementById('emoji-btn'),
    emojiPanel: document.getElementById('emoji-panel'),
    emojiCategories: document.getElementById('emoji-categories'),
    emojiGrid: document.getElementById('emoji-grid'),
    createChatModal: document.getElementById('create-chat-modal'),
    createChatClose: document.getElementById('create-chat-close'),
    createGroupBtn: document.getElementById('create-group'),
    cancelCreateBtn: document.getElementById('cancel-create'),
    addMembersModal: document.getElementById('add-members-modal'),
    addMembersClose: document.getElementById('add-members-close'),
    addMembersBtn: document.getElementById('add-members'),
    cancelAddBtn: document.getElementById('cancel-add'),
    settingsModal: document.getElementById('settings-modal'),
    settingsClose: document.getElementById('settings-close'),
    chatNameInput: document.getElementById('chat-name'),
    contactsSearch: document.getElementById('contacts-search'),
    contactsList: document.getElementById('contacts-list'),
    selectedContacts: document.getElementById('selected-contacts'),
    addMembersSearch: document.getElementById('add-members-search'),
    addMembersList: document.getElementById('add-members-list'),
    selectedMembers: document.getElementById('selected-members'),
    newChatBtn: document.getElementById('new-chat-btn'),
    attachBtn: document.getElementById('attach-btn'),
    stickerBtn: document.getElementById('sticker-btn'),
    voiceCall: document.getElementById('voice-call'),
    videoCall: document.getElementById('video-call'),
    chatSearch: document.getElementById('chat-search'),
    chatMenu: document.getElementById('chat-menu'),
    settingsBtn: document.getElementById('settings-btn'),
    themeOptions: document.querySelectorAll('.theme-option'),
    scaleValue: document.getElementById('scale-value'),
    fontSizeValue: document.getElementById('font-size-value'),
    uiScaleSlider: document.getElementById('ui-scale'),
    fontSizeSlider: document.getElementById('font-size'),
    voiceToggle: document.getElementById('voice-toggle')
};

function closeAllContextMenus() {
    const menus = document.querySelectorAll('.chat-item-context-menu, .chat-context-menu, .context-menu');
    menus.forEach(menu => {
        if (menu.parentNode) {
            document.body.removeChild(menu);
        }
    });
    appState.activeContextMenu = null;
}

function initApp() {
    console.log('🚀 Инициализация Telegram Web...');
    
    loadSettings();
    setTheme(appState.theme);
    initUserData();
    renderChatsList();
    setActiveChat(appState.currentChatId);
    initEmojiSystem();
    VoiceRecorder.init();
    GroupManager.init();
    setupEventListeners();
    setupChatContextMenu();
    setupChatMenu();
    setupResponsiveBehavior();
    setupTextareaAutoResize();
    
    console.log('✅ Telegram Web готов к использованию!');
}

function loadSettings() {
    const savedSettings = localStorage.getItem('telegramSettings');
    if (savedSettings) {
        const settings = JSON.parse(savedSettings);
        appState.theme = settings.theme || 'dark';
        appState.uiScale = settings.uiScale || 100;
        telegramData.settings = { ...telegramData.settings, ...settings };
    }
    applyUIScale();
}

function applyUIScale() {
    const scale = appState.uiScale / 100;
    const fontSize = Math.max(12, Math.min(24, 16 * scale));
    
    document.querySelectorAll('.message-text').forEach(el => {
        el.style.fontSize = `${fontSize}px`;
        el.style.lineHeight = `${fontSize * 1.5}px`;
    });
    
    elements.messageInput.style.fontSize = `${fontSize}px`;
    document.documentElement.style.fontSize = `${appState.uiScale}%`;
    
    if (elements.scaleValue) {
        elements.scaleValue.textContent = `${appState.uiScale}%`;
    }
    if (elements.fontSizeValue) {
        elements.fontSizeValue.textContent = `${fontSize.toFixed(0)}px`;
    }
    if (elements.uiScaleSlider) {
        elements.uiScaleSlider.value = appState.uiScale;
        // Обновляем значение CSS переменной
        document.documentElement.style.setProperty('--ui-scale', appState.uiScale + '%');
    }
    if (elements.fontSizeSlider) {
        elements.fontSizeSlider.value = appState.uiScale;
    }
}

function saveSettings() {
    const settings = {
        theme: appState.theme,
        uiScale: appState.uiScale,
        fontSize: Math.max(12, Math.min(24, 16 * (appState.uiScale / 100))),
        notifications: telegramData.settings.notifications,
        sound: telegramData.settings.sound,
        onlineStatus: telegramData.settings.onlineStatus,
        autoDownloadMedia: telegramData.settings.autoDownloadMedia
    };
    localStorage.setItem('telegramSettings', JSON.stringify(settings));
}

function setTheme(theme) {
    appState.theme = theme;
    document.body.className = `${theme}-theme`;
    saveSettings();
    
    elements.themeOptions?.forEach(option => {
        option.classList.remove('active');
        if (option.dataset.theme === theme) {
            option.classList.add('active');
        }
    });
}

function initUserData() {
    const user = telegramData.currentUser;
    elements.userName.textContent = user.name;
    elements.userStatus.textContent = user.online ? 'в сети' : 'был(а) недавно';
}

function renderChatsList() {
    elements.chatsList.innerHTML = '';
    
    if (telegramData.chats.length === 0) {
        showEmptyState('chats', 'Нет чатов', 'Начните общение, создав новый чат');
        return;
    }
    
    const pinnedChats = telegramData.chats.filter(chat => chat.pinned);
    const unpinnedChats = telegramData.chats.filter(chat => !chat.pinned);
    
    const renderChatItem = (chat) => {
        const chatItem = document.createElement('div');
        chatItem.className = `chat-item ${chat.id === appState.currentChatId ? 'active' : ''} slide-in`;
        chatItem.dataset.chatId = chat.id;
        
        const avatarContainer = document.createElement('div');
        avatarContainer.className = 'chat-avatar';
        
        if (chat.type === 'group' || chat.type === 'channel') {
            const members = chat.type === 'group' ? telegramData.getGroupMembers(chat.members) : [];
            const avatar = AvatarGenerator.createAvatarElement(chat.name, chat.type !== 'private', members);
            avatarContainer.appendChild(avatar);
        } else {
            const avatar = AvatarGenerator.createAvatarElement(chat.name);
            avatarContainer.appendChild(avatar);
            
            const status = document.createElement('div');
            status.className = `online-status ${chat.online ? 'active' : 'inactive'}`;
            if (chat.away) status.classList.add('away');
            avatarContainer.appendChild(status);
        }
        
        const chatInfo = document.createElement('div');
        chatInfo.className = 'chat-info';
        
        const chatHeader = document.createElement('div');
        chatHeader.className = 'chat-header';
        
        const chatName = document.createElement('div');
        chatName.className = 'chat-name';
        
        if (chat.type === 'group' || chat.type === 'channel') {
            const icon = document.createElement('i');
            icon.className = chat.type === 'group' ? 'fas fa-users group-icon' : 'fas fa-bullhorn group-icon';
            chatName.appendChild(icon);
        }
        
        const nameSpan = document.createElement('span');
        nameSpan.textContent = chat.name;
        chatName.appendChild(nameSpan);
        
        const chatTime = document.createElement('div');
        chatTime.className = 'chat-time';
        chatTime.textContent = chat.time;
        
        chatHeader.appendChild(chatName);
        chatHeader.appendChild(chatTime);
        
        const chatPreview = document.createElement('div');
        chatPreview.className = 'chat-preview';
        
        const lastMessage = chat.messages[chat.messages.length - 1];
        let lastSender = '';
        let showSender = false;
        
        if (chat.type === 'group' && lastMessage) {
            if (lastMessage.incoming && lastMessage.senderId) {
                const sender = telegramData.getContactById(lastMessage.senderId);
                lastSender = sender ? `${sender.name}: ` : 'Участник: ';
                showSender = true;
            } else if (!lastMessage.incoming) {
                lastSender = 'Вы: ';
                showSender = true;
            }
        }
        
        if (showSender) {
            const senderSpan = document.createElement('span');
            senderSpan.className = 'last-sender';
            senderSpan.textContent = lastSender;
            chatPreview.appendChild(senderSpan);
        }
        
        const messageText = document.createElement('span');
        messageText.className = 'last-message-text';
        messageText.textContent = chat.lastMessage;
        chatPreview.appendChild(messageText);
        
        if (!lastMessage?.incoming && lastMessage) {
            const statusIndicator = document.createElement('span');
            statusIndicator.className = 'message-status-indicator';
            
            if (lastMessage.read) {
                statusIndicator.innerHTML = '<i class="fas fa-check-double read"></i>';
            } else if (lastMessage.sent) {
                statusIndicator.innerHTML = '<i class="fas fa-check sent"></i>';
            } else {
                statusIndicator.innerHTML = '<div class="unread"></div>';
            }
            
            chatPreview.appendChild(statusIndicator);
        }
        
        const chatMeta = document.createElement('div');
        chatMeta.className = 'chat-meta';
        
        if (chat.pinned) {
            const pinnedIcon = document.createElement('span');
            pinnedIcon.className = 'pinned-indicator';
            pinnedIcon.innerHTML = '<i class="fas fa-thumbtack"></i>';
            chatMeta.appendChild(pinnedIcon);
        }
        
        if (chat.unread > 0) {
            const badge = document.createElement('div');
            badge.className = 'unread-badge';
            badge.textContent = chat.unread;
            chatMeta.appendChild(badge);
        }
        
        chatInfo.appendChild(chatHeader);
        chatInfo.appendChild(chatPreview);
        chatInfo.appendChild(chatMeta);
        
        chatItem.appendChild(avatarContainer);
        chatItem.appendChild(chatInfo);
        
        chatItem.addEventListener('click', () => handleChatClick(chat.id));
        
        chatItem.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            showChatContextMenu(e, chatItem, chat);
        });
        
        elements.chatsList.appendChild(chatItem);
    };
    
    if (pinnedChats.length > 0) {
        const pinnedHeader = document.createElement('div');
        pinnedHeader.className = 'section-header';
        pinnedHeader.textContent = 'Закреплённые';
        elements.chatsList.appendChild(pinnedHeader);
        pinnedChats.forEach(renderChatItem);
    }
    
    if (unpinnedChats.length > 0) {
        if (pinnedChats.length > 0) {
            const divider = document.createElement('div');
            divider.className = 'section-header';
            divider.textContent = 'Все чаты';
            divider.style.marginTop = '8px';
            elements.chatsList.appendChild(divider);
        }
        unpinnedChats.forEach(renderChatItem);
    }
}

function showEmptyState(type, title, description) {
    const emptyState = document.createElement('div');
    emptyState.className = 'empty-state';
    
    const icon = document.createElement('div');
    icon.className = 'empty-state-icon';
    
    const titleEl = document.createElement('div');
    titleEl.className = 'empty-state-title';
    titleEl.textContent = title;
    
    const descEl = document.createElement('div');
    descEl.className = 'empty-state-description';
    descEl.textContent = description;
    
    switch(type) {
        case 'chats':
            icon.textContent = '💬';
            break;
        case 'contacts':
            icon.textContent = '👥';
            break;
        case 'calls':
            icon.textContent = '📞';
            break;
        default:
            icon.textContent = '📱';
    }
    
    emptyState.appendChild(icon);
    emptyState.appendChild(titleEl);
    emptyState.appendChild(descEl);
    
    elements.chatsList.appendChild(emptyState);
}

function handleChatClick(chatId) {
    closeAllContextMenus();
    setActiveChat(chatId);
    if (appState.isMobileView) {
        elements.sidebar.classList.add('hidden');
    }
}

function setActiveChat(chatId) {
    appState.currentChatId = chatId;
    
    document.querySelectorAll('.chat-item').forEach(item => {
        item.classList.remove('active');
        if (parseInt(item.dataset.chatId) === chatId) {
            item.classList.add('active');
        }
    });
    
    const chat = telegramData.chats.find(c => c.id === chatId);
    if (!chat) return;
    
    updateChatHeader(chat);

    // ПОМЕЧАЕМ ВСЕ СООБЩЕНИЯ КАК ПРОЧИТАННЫЕ
    chat.messages.forEach(message => {
        if (message.incoming && !message.read) {
            message.read = true;
        }
    });
    chat.unread = 0;

    renderMessages(chat.messages);
    scrollToBottom();
    renderChatsList();
}

function updateChatHeader(chat) {
    elements.currentChatName.textContent = chat.name;
    elements.currentChatStatus.textContent = chat.status;
    
    const avatarContainer = elements.currentChatAvatar;
    avatarContainer.innerHTML = '';
    
    if (chat.type === 'group') {
        const members = telegramData.getGroupMembers(chat.members);
        const avatar = AvatarGenerator.createAvatarElement(chat.name, true, members);
        avatarContainer.appendChild(avatar);
    } else {
        const avatar = AvatarGenerator.createAvatarElement(chat.name);
        avatarContainer.appendChild(avatar);
        
        if (chat.online && chat.type === 'private') {
            const status = document.createElement('div');
            status.className = 'online-status active';
            avatarContainer.appendChild(status);
        }
    }
}

function renderMessages(messages) {
    elements.messagesContainer.innerHTML = '';
    
    if (messages.length === 0) {
        showEmptyChatState();
        return;
    }
    
    addDateSeparator('Сегодня');
    
    messages.forEach(message => {
        let messageElement;
        if (message.type === 'voice') {
            messageElement = VoiceRecorder.createVoiceMessageElement(message, message.incoming);
        } else {
            messageElement = createMessageElement(message);
        }
        elements.messagesContainer.appendChild(messageElement);
    });
}

function createMessageElement(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${message.incoming ? 'incoming' : 'outgoing'} ${message.system ? 'system' : ''} fade-in`;
    
    if (message.system) {
        messageDiv.innerHTML = `
            <div class="message-content">
                <div class="message-text">${message.text}</div>
                <div class="message-info">
                    <span class="message-time">${message.time}</span>
                </div>
            </div>
        `;
        return messageDiv;
    }
    
    const avatar = message.incoming ? 
        `<div class="avatar-img" style="width: 32px; height: 32px; font-size: 16px;">${telegramData.chats.find(c => c.id === appState.currentChatId)?.avatar || '?'}</div>` : 
        '<div class="avatar-img" style="width: 32px; height: 32px; font-size: 16px;">Я</div>';
    
    const statusIcon = !message.incoming ? 
        `<div class="message-status">${message.read ? '✓✓' : '✓'}</div>` : '';
    
    messageDiv.innerHTML = `
        ${message.incoming ? avatar : ''}
        <div class="message-content">
            <div class="message-text">${message.text}</div>
            <div class="message-info">
                <span class="message-time">${message.time}</span>
                ${statusIcon}
            </div>
        </div>
        ${!message.incoming ? avatar : ''}
    `;
    
    return messageDiv;
}

function showEmptyChatState() {
    const emptyState = document.createElement('div');
    emptyState.className = 'empty-state';
    emptyState.innerHTML = `
        <div class="empty-state-icon">👋</div>
        <div class="empty-state-title">Начните общение</div>
        <div class="empty-state-description">Отправьте первое сообщение в этот чат</div>
    `;
    elements.messagesContainer.appendChild(emptyState);
}

function addDateSeparator(text) {
    const dateDiv = document.createElement('div');
    dateDiv.className = 'message-date';
    dateDiv.innerHTML = `<span>${text}</span>`;
    elements.messagesContainer.appendChild(dateDiv);
}

function sendMessage() {
    const text = elements.messageInput.value.trim();
    if (!text) return;
    
    const chat = telegramData.chats.find(c => c.id === appState.currentChatId);
    if (!chat) return;
    
    const now = new Date();
    const time = formatTime(now);
    
    const newMessage = {
        id: appState.messageIdCounter++,
        text: text,
        time: time,
        incoming: false,
        read: false,
        sent: true
    };
    
    chat.messages.push(newMessage);
    updateChatLastMessage(chat, text, time);
    
    elements.messageInput.value = '';
    setupTextareaAutoResize();
    
    renderMessages(chat.messages);
    scrollToBottom();
    renderChatsList();
    
    simulateReply(chat);
    
    setTimeout(() => {
        newMessage.read = true;
        const lastMessage = elements.messagesContainer.lastElementChild;
        if (lastMessage && lastMessage.classList.contains('outgoing')) {
            const statusEl = lastMessage.querySelector('.message-status');
            if (statusEl) {
                statusEl.textContent = '✓✓';
                statusEl.style.animation = 'checkmark 0.3s ease-out';
            }
        }
        
        renderChatsList();
    }, 2000);
}

function updateChatLastMessage(chat, text, time) {
    const maxLength = 30;
    const trimmedText = text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
    
    chat.lastMessage = trimmedText;
    chat.time = time;
}

function formatTime(date) {
    return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
}

function simulateReply(chat) {
    const delay = 1000 + Math.random() * 2000;
    
    setTimeout(() => {
        const replies = [
            "Принято! 👍",
            "Интересно... 🤔",
            "Хорошо, понял 👌",
            "Спасибо за информацию! 🙏",
            "Давай обсудим это позже ⏰",
            "Отлично! 🎉",
            "Я думаю об этом 💭",
            "Согласен с тобой 🤝",
            "Надо подумать 🧠",
            "Интересная идея 💡"
        ];
        
        const randomReply = replies[Math.floor(Math.random() * replies.length)];
        const now = new Date();
        const time = formatTime(now);
        
        const replyMessage = {
            id: appState.messageIdCounter++,
            text: randomReply,
            time: time,
            incoming: true,
            read: false
        };
        
        chat.messages.push(replyMessage);
        updateChatLastMessage(chat, randomReply, time);
        chat.unread += 1;
        
        if (appState.currentChatId === chat.id) {
            const messageElement = createMessageElement(replyMessage);
            elements.messagesContainer.appendChild(messageElement);
            scrollToBottom();
        }
        
        renderChatsList();
    }, delay);
}

function scrollToBottom() {
    setTimeout(() => {
        elements.messagesContainer.scrollTop = elements.messagesContainer.scrollHeight;
    }, 100);
}

// ИСПРАВЛЕННАЯ СИСТЕМА ЭМОДЗИ
function initEmojiSystem() {
    renderEmojiCategories();
    renderEmojis('recent');
    setupEmojiEventListeners();
}

function renderEmojiCategories() {
    if (!elements.emojiCategories) return;
    
    elements.emojiCategories.innerHTML = '';
    
    emojiData.categories.forEach(category => {
        const button = document.createElement('button');
        button.className = `emoji-category-btn ${category.id === 'recent' ? 'active' : ''}`;
        button.dataset.category = category.id;
        button.innerHTML = category.icon;
        button.title = category.name;
        
        elements.emojiCategories.appendChild(button);
    });
}

function renderEmojis(categoryId) {
    if (!elements.emojiGrid) return;
    
    elements.emojiGrid.innerHTML = '';
    appState.currentEmojiCategory = categoryId;
    
    const emojis = emojiData.getEmojisByCategory(categoryId);
    
    if (emojis.length === 0) {
        const noResults = document.createElement('div');
        noResults.style.cssText = `
            grid-column: 1 / -1;
            text-align: center;
            padding: 20px;
            color: var(--color-text-tertiary);
        `;
        noResults.textContent = 'Эмодзи не найдены';
        elements.emojiGrid.appendChild(noResults);
        return;
    }
    
    emojis.forEach((emoji, index) => {
        const emojiItem = document.createElement('div');
        emojiItem.className = 'emoji-item';
        emojiItem.textContent = emoji;
        emojiItem.title = `Добавить ${emoji}`;
        
        emojiItem.style.opacity = '0';
        emojiItem.style.transform = 'scale(0.8)';
        
        setTimeout(() => {
            emojiItem.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
            emojiItem.style.opacity = '1';
            emojiItem.style.transform = 'scale(1)';
        }, index * 10);
        
        emojiItem.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            emojiItem.style.transform = 'scale(0.9)';
            setTimeout(() => {
                emojiItem.style.transform = 'scale(1)';
            }, 150);
            
            insertEmoji(emoji);
            emojiData.addToRecent(emoji);
            
            if (categoryId !== 'recent') {
                setTimeout(() => {
                    renderEmojis('recent');
                }, 300);
            }
        });
        
        emojiItem.addEventListener('mouseenter', () => {
            emojiItem.style.transform = 'scale(1.1)';
        });
        
        emojiItem.addEventListener('mouseleave', () => {
            emojiItem.style.transform = 'scale(1)';
        });
        
        elements.emojiGrid.appendChild(emojiItem);
    });
    
    document.querySelectorAll('.emoji-category-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.category === categoryId) {
            btn.classList.add('active');
        }
    });
}

function insertEmoji(emoji) {
    const input = elements.messageInput;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    
    input.value = input.value.substring(0, start) + emoji + input.value.substring(end);
    input.focus();
    input.setSelectionRange(start + emoji.length, start + emoji.length);
    
    setupTextareaAutoResize();
    showEmojiAnimation(emoji);
}

function showEmojiAnimation(emoji) {
    const animation = document.createElement('div');
    animation.className = 'emoji-animation';
    animation.textContent = emoji;
    animation.style.cssText = `
        position: fixed;
        font-size: 32px;
        pointer-events: none;
        z-index: 1000;
        opacity: 0;
        transform: translateY(0) scale(1);
    `;
    
    const rect = elements.emojiBtn.getBoundingClientRect();
    animation.style.left = `${rect.left + rect.width / 2}px`;
    animation.style.top = `${rect.top}px`;
    
    document.body.appendChild(animation);
    
    requestAnimationFrame(() => {
        animation.style.transition = 'opacity 0.3s ease, transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
        animation.style.opacity = '1';
        animation.style.transform = 'translateY(-80px) scale(1.5)';
        
        setTimeout(() => {
            animation.style.opacity = '0';
            animation.style.transform = 'translateY(-100px) scale(0.5)';
            
            setTimeout(() => {
                if (animation.parentNode) {
                    document.body.removeChild(animation);
                }
            }, 300);
        }, 700);
    });
}

function setupEmojiEventListeners() {
    if (!elements.emojiBtn) return;
    
    elements.emojiBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        appState.emojiPanelVisible = !appState.emojiPanelVisible;
        elements.emojiPanel.classList.toggle('active', appState.emojiPanelVisible);
        
        if (appState.emojiPanelVisible) {
            renderEmojis('recent');
            
            elements.emojiPanel.style.opacity = '0';
            elements.emojiPanel.style.transform = 'translateY(10px)';
            
            requestAnimationFrame(() => {
                elements.emojiPanel.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
                elements.emojiPanel.style.opacity = '1';
                elements.emojiPanel.style.transform = 'translateY(0)';
            });
        } else {
            elements.emojiPanel.style.opacity = '0';
            elements.emojiPanel.style.transform = 'translateY(10px)';
            
            setTimeout(() => {
                elements.emojiPanel.classList.remove('active');
                elements.emojiPanel.style.transition = '';
                elements.emojiPanel.style.opacity = '';
                elements.emojiPanel.style.transform = '';
            }, 200);
        }
    });
    
    if (elements.emojiCategories) {
        elements.emojiCategories.addEventListener('click', (e) => {
            const categoryBtn = e.target.closest('.emoji-category-btn');
            if (categoryBtn) {
                const categoryId = categoryBtn.dataset.category;
                renderEmojis(categoryId);
                
                elements.emojiGrid.style.opacity = '0.5';
                setTimeout(() => {
                    elements.emojiGrid.style.opacity = '1';
                    elements.emojiGrid.style.transition = 'opacity 0.2s ease';
                }, 50);
            }
        });
    }
    
    document.addEventListener('click', (e) => {
        if (appState.emojiPanelVisible && 
            elements.emojiPanel && 
            !elements.emojiPanel.contains(e.target) && 
            e.target !== elements.emojiBtn &&
            !e.target.closest('.emoji-btn')) {
            
            elements.emojiPanel.style.opacity = '0';
            elements.emojiPanel.style.transform = 'translateY(10px)';
            
            setTimeout(() => {
                appState.emojiPanelVisible = false;
                elements.emojiPanel.classList.remove('active');
                elements.emojiPanel.style.transition = '';
                elements.emojiGrid.style.opacity = '';
                elements.emojiGrid.style.transition = '';
            }, 200);
        }
    });
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && appState.emojiPanelVisible) {
            appState.emojiPanelVisible = false;
            elements.emojiPanel.classList.remove('active');
        }
    });
}

function renderContactsList(container, selectedSet) {
    if (!container) return;
    
    container.innerHTML = '';
    
    if (telegramData.contacts.length === 0) {
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        emptyState.style.padding = '20px';
        emptyState.innerHTML = `
            <div class="empty-state-icon">👥</div>
            <div class="empty-state-title">Нет контактов</div>
        `;
        container.appendChild(emptyState);
        return;
    }
    
    telegramData.contacts.forEach(contact => {
        const contactItem = document.createElement('div');
        contactItem.className = 'contact-item';
        contactItem.dataset.contactId = contact.id;
        
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'contact-checkbox';
        checkbox.checked = selectedSet.has(contact.id);
        
        const contactInfo = document.createElement('div');
        contactInfo.className = 'contact-info';
        
        const avatar = AvatarGenerator.createAvatarElement(contact.name);
        avatar.style.width = '40px';
        avatar.style.height = '40px';
        avatar.style.fontSize = '16px';
        
        const contactName = document.createElement('div');
        contactName.className = 'contact-name';
        contactName.textContent = contact.name;
        
        contactInfo.appendChild(avatar);
        contactInfo.appendChild(contactName);
        
        contactItem.appendChild(checkbox);
        contactItem.appendChild(contactInfo);
        
        checkbox.addEventListener('change', () => {
            if (checkbox.checked) {
                selectedSet.add(contact.id);
            } else {
                selectedSet.delete(contact.id);
            }
            updateSelectedContacts(selectedSet);
        });
        
        container.appendChild(contactItem);
    });
}

function updateSelectedContacts(selectedSet) {
    const container = selectedSet === appState.selectedContacts ? 
        elements.selectedContacts : elements.selectedMembers;
    
    if (!container) return;
    
    container.innerHTML = '';
    
    selectedSet.forEach(contactId => {
        const contact = telegramData.getContactById(contactId);
        if (!contact) return;
        
        const selectedContact = document.createElement('div');
        selectedContact.className = 'selected-contact';
        
        const nameSpan = document.createElement('span');
        nameSpan.textContent = contact.name;
        
        const removeBtn = document.createElement('button');
        removeBtn.className = 'remove-contact';
        removeBtn.innerHTML = '×';
        removeBtn.title = 'Удалить';
        
        removeBtn.addEventListener('click', () => {
            selectedSet.delete(contactId);
            updateSelectedContacts(selectedSet);
            const checkbox = document.querySelector(`[data-contact-id="${contactId}"] .contact-checkbox`);
            if (checkbox) checkbox.checked = false;
        });
        
        selectedContact.appendChild(nameSpan);
        selectedContact.appendChild(removeBtn);
        container.appendChild(selectedContact);
    });
}

function createGroupChat() {
    const chatName = elements.chatNameInput ? elements.chatNameInput.value.trim() : '';
    if (!chatName) {
        alert('Введите название группы');
        return;
    }
    
    if (appState.selectedContacts.size === 0) {
        alert('Выберите хотя бы одного участника');
        return;
    }
    
    const memberIds = Array.from(appState.selectedContacts);
    const newChat = telegramData.createGroupChat(chatName, memberIds);
    
    if (elements.createChatModal) {
        elements.createChatModal.classList.remove('active');
    }
    if (elements.chatNameInput) {
        elements.chatNameInput.value = '';
    }
    appState.selectedContacts.clear();
    if (elements.selectedContacts) {
        elements.selectedContacts.innerHTML = '';
    }
    
    setTimeout(() => {
        setActiveChat(newChat.id);
        renderChatsList();
    }, 300);
}

function addMembersToGroup() {
    if (appState.selectedMembers.size === 0) {
        alert('Выберите участников для добавления');
        return;
    }
    
    const memberIds = Array.from(appState.selectedMembers);
    const success = telegramData.addMembersToGroup(appState.currentChatId, memberIds);
    
    if (success) {
        if (elements.addMembersModal) {
            elements.addMembersModal.classList.remove('active');
        }
        appState.selectedMembers.clear();
        if (elements.selectedMembers) {
            elements.selectedMembers.innerHTML = '';
        }
        
        const chat = telegramData.chats.find(c => c.id === appState.currentChatId);
        if (chat) {
            updateChatHeader(chat);
            renderMessages(chat.messages);
            renderChatsList();
            
            if (GroupManager.currentGroup && GroupManager.currentGroup.id === chat.id) {
                GroupManager.renderMembersList();
                GroupManager.elements.memberCount.textContent = chat.members.length;
            }
        }
    }
}

function setupEventListeners() {
    // Закрываем контекстные меню при клике вне
    document.addEventListener('click', (e) => {
        if (appState.activeContextMenu) {
            const menu = document.querySelector(appState.activeContextMenu);
            if (menu && !menu.contains(e.target) && !e.target.closest('.chat-item')) {
                closeAllContextMenus();
            }
        }
    });
    
    // Отправка сообщения
    if (elements.sendButton) {
        elements.sendButton.addEventListener('click', sendMessage);
    }
    
    if (elements.messageInput) {
        elements.messageInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });
    }
    
    // Кнопка назад на мобильных
    if (elements.backBtn) {
        elements.backBtn.addEventListener('click', () => {
            if (appState.isMobileView) {
                elements.sidebar.classList.remove('hidden');
            }
        });
    }
    
    // Вкладки
    elements.tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tab = btn.dataset.tab;
            elements.tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            appState.currentTab = tab;
            
            if (tab === 'contacts') {
                showEmptyState('contacts', 'Контакты', 'Список ваших контактов');
            } else if (tab === 'calls') {
                showEmptyState('calls', 'Звонки', 'История звонков');
            } else {
                renderChatsList();
            }
        });
    });
    
    // Создание нового чата
    if (elements.newChatBtn) {
        elements.newChatBtn.addEventListener('click', () => {
            if (elements.createChatModal) {
                elements.createChatModal.classList.add('active');
                renderContactsList(elements.contactsList, appState.selectedContacts);
            }
        });
    }
    
    // Создание группы
    if (elements.createGroupBtn) {
        elements.createGroupBtn.addEventListener('click', createGroupChat);
    }
    
    if (elements.cancelCreateBtn) {
        elements.cancelCreateBtn.addEventListener('click', () => {
            if (elements.createChatModal) {
                elements.createChatModal.classList.remove('active');
            }
            if (elements.chatNameInput) {
                elements.chatNameInput.value = '';
            }
            appState.selectedContacts.clear();
            if (elements.selectedContacts) {
                elements.selectedContacts.innerHTML = '';
            }
        });
    }
    
    if (elements.createChatClose) {
        elements.createChatClose.addEventListener('click', () => {
            if (elements.createChatModal) {
                elements.createChatModal.classList.remove('active');
            }
        });
    }
    
    // Добавление участников
    if (elements.addMembersBtn) {
        elements.addMembersBtn.addEventListener('click', addMembersToGroup);
    }
    
    if (elements.cancelAddBtn) {
        elements.cancelAddBtn.addEventListener('click', () => {
            if (elements.addMembersModal) {
                elements.addMembersModal.classList.remove('active');
            }
            appState.selectedMembers.clear();
            if (elements.selectedMembers) {
                elements.selectedMembers.innerHTML = '';
            }
        });
    }
    
    if (elements.addMembersClose) {
        elements.addMembersClose.addEventListener('click', () => {
            if (elements.addMembersModal) {
                elements.addMembersModal.classList.remove('active');
            }
        });
    }
    
    // Меню чата - ИСПРАВЛЕНО: предотвращаем дублирование
    let chatMenuTimeout = null;
    if (elements.chatMenu) {
        elements.chatMenu.addEventListener('click', (e) => {
            e.stopPropagation();
            
            // Защита от двойного клика
            if (chatMenuTimeout) {
                clearTimeout(chatMenuTimeout);
                chatMenuTimeout = null;
                closeAllContextMenus();
                return;
            }
            
            // Если уже открыто меню, закрываем его
            if (document.querySelector('.chat-context-menu')) {
                closeAllContextMenus();
                return;
            }
            
            const chat = telegramData.chats.find(c => c.id === appState.currentChatId);
            if (!chat) return;
            
            const isGroup = chat.type === 'group';
            const isChannel = chat.type === 'channel';
            const isPrivate = chat.type === 'private';
            
            const menu = document.createElement('div');
            menu.className = 'chat-context-menu';
            
            let menuHTML = '';
            
            if (isPrivate) {
                menuHTML += `
                    <div class="menu-section">
                        <div class="menu-section-title">Контакт</div>
                        <button class="menu-item" data-action="view-profile">
                            <i class="fas fa-user"></i>
                            <span>Профиль</span>
                        </button>
                        <button class="menu-item" data-action="share-contact">
                            <i class="fas fa-share-alt"></i>
                            <span>Поделиться контактом</span>
                        </button>
                        <button class="menu-item" data-action="add-contact">
                            <i class="fas fa-user-plus"></i>
                            <span>Добавить в контакты</span>
                        </button>
                    </div>
                `;
            }
            
            menuHTML += `
                <div class="menu-section">
                    <div class="menu-section-title">Уведомления</div>
                    <button class="menu-item" data-action="mute-notifications">
                        <i class="fas fa-volume-mute"></i>
                        <span>Отключить уведомления</span>
                    </button>
                    <button class="menu-item" data-action="custom-notifications">
                        <i class="fas fa-sliders-h"></i>
                        <span>Настроить уведомления</span>
                    </button>
                </div>
            `;
            
            menuHTML += `
                <div class="menu-section">
                    <div class="menu-section-title">Медиа</div>
                    <button class="menu-item" data-action="view-media">
                        <i class="fas fa-images"></i>
                        <span>Медиа, ссылки и документы</span>
                    </button>
                    <button class="menu-item" data-action="search-messages">
                        <i class="fas fa-search"></i>
                        <span>Поиск по сообщениям</span>
                    </button>
                    <button class="menu-item" data-action="export-chat">
                        <i class="fas fa-file-export"></i>
                        <span>Экспорт истории чата</span>
                    </button>
                </div>
            `;
            
            if (isGroup) {
                menuHTML += `
                    <div class="menu-section">
                        <div class="menu-section-title">Управление группой</div>
                        <button class="menu-item" data-action="group-info">
                            <i class="fas fa-info-circle"></i>
                            <span>Информация о группе</span>
                        </button>
                        <button class="menu-item" data-action="group-members">
                            <i class="fas fa-users"></i>
                            <span>Участники</span>
                        </button>
                        <button class="menu-item" data-action="group-permissions">
                            <i class="fas fa-shield-alt"></i>
                            <span>Разрешения</span>
                        </button>
                        <button class="menu-item" data-action="invite-link">
                            <i class="fas fa-link"></i>
                            <span>Ссылка для приглашения</span>
                        </button>
                    </div>
                `;
            }
            
            menuHTML += `
                <div class="menu-section">
                    <div class="menu-section-title">Очистка</div>
                    <button class="menu-item" data-action="clear-history">
                        <i class="fas fa-broom"></i>
                        <span>Очистить историю</span>
                    </button>
                    <button class="menu-item" data-action="delete-chat" class="danger">
                        <i class="fas fa-trash-alt"></i>
                        <span>Удалить чат</span>
                    </button>
                </div>
            `;
            
            menu.innerHTML = menuHTML;
            
            const rect = elements.chatMenu.getBoundingClientRect();
            menu.style.left = `${rect.left - 280}px`;
            menu.style.top = `${rect.bottom + 5}px`;
            
            setTimeout(() => {
                const menuRect = menu.getBoundingClientRect();
                const windowWidth = window.innerWidth;
                const windowHeight = window.innerHeight;
                
                if (menuRect.left < 10) {
                    menu.style.left = '10px';
                }
                
                if (menuRect.right > windowWidth) {
                    menu.style.left = `${windowWidth - menuRect.width - 10}px`;
                }
                
                if (menuRect.bottom > windowHeight) {
                    menu.style.top = `${rect.top - menuRect.height - 5}px`;
                }
            }, 0);
            
            const actions = {
                'view-profile': () => {
                    if (isPrivate) {
                        alert(`Профиль: ${chat.name}`);
                    }
                },
                'share-contact': () => {
                    showNotification('Контакт доступен для общего доступа');
                },
                'add-contact': () => {
                    showNotification('Контакт добавлен');
                },
                'mute-notifications': () => {
                    showNotification('Уведомления отключены');
                },
                'custom-notifications': () => {
                    showNotification('Настройки уведомлений открыты');
                },
                'view-media': () => {
                    showNotification('Медиафайлы открыты');
                },
                'search-messages': () => {
                    alert('Поиск по сообщениям');
                },
                'export-chat': () => {
                    showNotification('Экспорт чата начат');
                },
                'group-info': () => {
                    if (isGroup) {
                        GroupManager.openGroupSettings(chat);
                    }
                },
                'group-members': () => {
                    if (isGroup) {
                        GroupManager.openGroupSettings(chat);
                    }
                },
                'group-permissions': () => {
                    showNotification('Настройки разрешений открыты');
                },
                'invite-link': () => {
                    if (isGroup) {
                        GroupManager.generateInviteLink();
                    }
                },
                'clear-history': () => {
                    if (confirm('Очистить всю историю переписки? Это действие нельзя отменить.')) {
                        chat.messages = [];
                        renderMessages([]);
                        showNotification('История чата очищена');
                    }
                },
                'delete-chat': () => {
                    deleteChat(chat.id);
                }
            };
            
            menu.querySelectorAll('.menu-item').forEach(item => {
                const action = item.dataset.action;
                if (actions[action]) {
                    item.addEventListener('click', () => {
                        actions[action]();
                        closeAllContextMenus();
                        chatMenuTimeout = null;
                    });
                }
            });
            
            document.body.appendChild(menu);
            appState.activeContextMenu = '.chat-context-menu';
            
            const closeMenu = (e) => {
                if (!menu.contains(e.target) && e.target !== elements.chatMenu) {
                    closeAllContextMenus();
                    chatMenuTimeout = null;
                }
            };
            
            setTimeout(() => {
                document.addEventListener('click', closeMenu);
            }, 0);
            
            chatMenuTimeout = setTimeout(() => {
                chatMenuTimeout = null;
            }, 300);
        });
    }

    // Меню настроек
    if (elements.menuToggle) {
        elements.menuToggle.addEventListener('click', () => {
            if (appState.isMobileView) {
                elements.sidebar.classList.toggle('hidden');
            } else {
                if (elements.settingsModal) {
                    elements.settingsModal.classList.add('active');
                }
            }
        });
    }
    
    // Кнопка настроек
    if (elements.settingsBtn) {
        elements.settingsBtn.addEventListener('click', () => {
            if (elements.settingsModal) {
                elements.settingsModal.classList.add('active');
            }
        });
    }
    
    // Закрытие настроек
    if (elements.settingsClose) {
        elements.settingsClose.addEventListener('click', () => {
            if (elements.settingsModal) {
                elements.settingsModal.classList.remove('active');
            }
        });
    }
    
    // Выбор темы
    elements.themeOptions.forEach(option => {
        option.addEventListener('click', () => {
            const theme = option.dataset.theme;
            setTheme(theme);
        });
    });
    
    // Слайдер масштаба
    if (elements.uiScaleSlider) {
        elements.uiScaleSlider.addEventListener('input', (e) => {
            appState.uiScale = parseInt(e.target.value);
            if (elements.scaleValue) {
                elements.scaleValue.textContent = `${appState.uiScale}%`;
            }
            
            const fontSize = Math.max(12, Math.min(24, 16 * (appState.uiScale / 100)));
            if (elements.fontSizeValue) {
                elements.fontSizeValue.textContent = `${fontSize.toFixed(0)}px`;
            }
            
            applyUIScale();
            saveSettings();
        });
    }
    
    // Закрытие модалок при клике на оверлей
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.classList.remove('active');
            if (e.target === elements.createChatModal) {
                if (elements.chatNameInput) {
                    elements.chatNameInput.value = '';
                }
                appState.selectedContacts.clear();
                if (elements.selectedContacts) {
                    elements.selectedContacts.innerHTML = '';
                }
            } else if (e.target === elements.addMembersModal) {
                appState.selectedMembers.clear();
                if (elements.selectedMembers) {
                    elements.selectedMembers.innerHTML = '';
                }
            }
        }
    });
    
    // Поиск в чатах
    if (elements.searchInput) {
        elements.searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase().trim();
            
            document.querySelectorAll('.chat-item').forEach(item => {
                const chatName = item.querySelector('.chat-name span')?.textContent.toLowerCase();
                const lastMessage = item.querySelector('.last-message-text')?.textContent.toLowerCase();
                
                if ((chatName && chatName.includes(query)) || (lastMessage && lastMessage.includes(query))) {
                    item.style.display = 'flex';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    }

    // Подсказка для голосовых сообщений
    if (elements.voiceToggle) {
        elements.voiceToggle.addEventListener('click', (e) => {
            if (!VoiceRecorder.isRecording) {
                showNotification('Удерживайте кнопку для записи голосового сообщения', 'info');
            }
        });
        
        elements.voiceToggle.addEventListener('contextmenu', (e) => {
            e.preventDefault();
        });
    }
    
    // Другие кнопки
    if (elements.attachBtn) {
        elements.attachBtn.addEventListener('click', () => showNotification('Прикрепление файла', 'info'));
    }
    if (elements.stickerBtn) {
        elements.stickerBtn.addEventListener('click', () => showNotification('Стикеры', 'info'));
    }
    if (elements.voiceCall) {
        elements.voiceCall.addEventListener('click', () => showNotification('Голосовой звонок', 'info'));
    }
    if (elements.videoCall) {
        elements.videoCall.addEventListener('click', () => showNotification('Видеозвонок', 'info'));
    }
    if (elements.chatSearch) {
        elements.chatSearch.addEventListener('click', () => showNotification('Поиск в чате', 'info'));
    }
}

function setupTextareaAutoResize() {
    const textarea = elements.messageInput;
    if (!textarea) return;
    
    function autoResize() {
        textarea.style.height = 'auto';
        textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
        textarea.style.overflowY = textarea.scrollHeight > 120 ? 'auto' : 'hidden';
    }
    
    textarea.addEventListener('input', autoResize);
    autoResize();
}

function setupResponsiveBehavior() {
    function handleResize() {
        appState.isMobileView = window.innerWidth <= 768;
        
        if (!appState.isMobileView) {
            elements.sidebar.classList.remove('hidden');
        } else {
            if (appState.emojiPanelVisible) {
                appState.emojiPanelVisible = false;
                if (elements.emojiPanel) {
                    elements.emojiPanel.classList.remove('active');
                }
            }
        }
    }
    
    window.addEventListener('resize', handleResize);
    handleResize();
}

function setupChatContextMenu() {
    document.addEventListener('click', (e) => {
        const contextMenu = document.querySelector('.chat-item-context-menu');
        if (contextMenu && !contextMenu.contains(e.target) && !e.target.closest('.chat-item')) {
            document.body.removeChild(contextMenu);
            appState.activeContextMenu = null;
        }
    });
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeAllContextMenus();
        }
    });
}

// ИСПРАВЛЕННАЯ ФУНКЦИЯ КОНТЕКСТНОГО МЕНЮ
function showChatContextMenu(e, chatItem, chat) {
    e.preventDefault();
    e.stopPropagation();
    
    closeAllContextMenus();
    
    const chatId = chat.id;
    const isPinned = chat.pinned;
    
    const menu = document.createElement('div');
    menu.className = 'chat-item-context-menu';
    
    const menuItems = [
        {
            icon: isPinned ? 'fas fa-thumbtack' : 'far fa-thumbtack',
            text: isPinned ? 'Открепить' : 'Закрепить',
            action: () => togglePinChat(chatId),
            className: isPinned ? 'pinned' : ''
        },
        {
            icon: 'far fa-check-circle',
            text: 'Отметить как прочитанное',
            action: () => markAsRead(chatId)
        },
        {
            icon: 'fas fa-volume-mute',
            text: 'Отключить уведомления',
            action: () => muteChat(chatId)
        },
        {
            icon: 'far fa-star',
            text: 'Добавить в избранное',
            action: () => addToFavorites(chatId)
        },
        {
            icon: 'fas fa-archive',
            text: 'Архивировать',
            action: () => archiveChat(chatId)
        },
        {
            icon: 'fas fa-trash-alt',
            text: 'Удалить чат',
            action: () => deleteChat(chatId),
            className: 'danger'
        }
    ];
    
    let menuHTML = '';
    menuItems.forEach(item => {
        menuHTML += `
            <button class="menu-item ${item.className || ''}" data-action="${item.text}">
                <i class="${item.icon}"></i>
                <span>${item.text}</span>
            </button>
        `;
    });
    
    menu.innerHTML = menuHTML;
    
    // Позиционируем меню
    const x = e.clientX;
    const y = e.clientY;
    menu.style.left = `${x}px`;
    menu.style.top = `${y}px`;
    
    document.body.appendChild(menu);
    
    // Корректируем позицию, чтобы не выходило за экран
    setTimeout(() => {
        const rect = menu.getBoundingClientRect();
        const windowWidth = window.innerWidth;
        const windowHeight = window.innerHeight;
        
        if (rect.right > windowWidth) {
            menu.style.left = `${x - rect.width}px`;
        }
        
        if (rect.bottom > windowHeight) {
            menu.style.top = `${y - rect.height}px`;
        }
    }, 0);
    
    // Добавляем обработчики
    menu.querySelectorAll('.menu-item').forEach(item => {
        const actionText = item.dataset.action;
        const menuItem = menuItems.find(mi => mi.text === actionText);
        if (menuItem) {
            item.addEventListener('click', (e) => {
                e.stopPropagation();
                menuItem.action();
                closeAllContextMenus();
            });
        }
    });
    
    // Закрытие при клике вне меню
    const closeMenu = (e) => {
        if (!menu.contains(e.target) && !chatItem.contains(e.target)) {
            closeAllContextMenus();
            document.removeEventListener('click', closeMenu);
        }
    };
    
    setTimeout(() => {
        document.addEventListener('click', closeMenu);
    }, 100);
    
    appState.activeContextMenu = menu;
}

function togglePinChat(chatId) {
    const chat = telegramData.chats.find(c => c.id === chatId);
    if (chat) {
        chat.pinned = !chat.pinned;
        renderChatsList();
        showNotification(chat.pinned ? 'Чат закреплен' : 'Чат откреплен');
    }
}

function markAsRead(chatId) {
    const chat = telegramData.chats.find(c => c.id === chatId);
    if (chat) {
        chat.unread = 0;
        renderChatsList();
        showNotification('Чат отмечен как прочитанный');
    }
}

function muteChat(chatId) {
    showNotification('Уведомления отключены для этого чата');
}

function addToFavorites(chatId) {
    showNotification('Чат добавлен в избранное');
}

function archiveChat(chatId) {
    const chat = telegramData.chats.find(c => c.id === chatId);
    if (chat) {
        telegramData.chats = telegramData.chats.filter(c => c.id !== chatId);
        renderChatsList();
        showNotification('Чат архивирован');
        
        if (appState.currentChatId === chatId) {
            setActiveChat(telegramData.chats[0]?.id || 1);
        }
    }
}

function deleteChat(chatId) {
    if (confirm('Вы действительно хотите удалить этот чат? Все сообщения будут удалены.')) {
        const chatIndex = telegramData.chats.findIndex(c => c.id === chatId);
        if (chatIndex > -1) {
            telegramData.chats.splice(chatIndex, 1);
            renderChatsList();
            showNotification('Чат удален');
            
            if (appState.currentChatId === chatId) {
                setActiveChat(telegramData.chats[0]?.id || 1);
            }
        }
    }
}

function setupChatMenu() {
    if (!elements.chatMenu) return;
    
    // Функция уже настроена в setupEventListeners
    // Добавляем только обработчик Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeAllContextMenus();
        }
    });
}

function showNotification(message, type = 'info') {
    // Удаляем старые уведомления
    document.querySelectorAll('.notification').forEach(n => n.remove());
    
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    
    let bgColor = 'var(--color-primary)';
    if (type === 'success') bgColor = '#34c759';
    if (type === 'warning') bgColor = '#ff9500';
    if (type === 'error') bgColor = '#ff3b30';
    if (type === 'info') bgColor = '#5856d6';
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: ${bgColor};
        color: white;
        padding: 12px 24px;
        border-radius: var(--radius-lg);
        box-shadow: var(--shadow-xl);
        z-index: 10000;
        animation: slideDown 0.3s ease-out;
        font-weight: 500;
        max-width: 400px;
        text-align: center;
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.1);
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideUp 0.3s ease-out';
        setTimeout(() => {
            if (notification.parentNode) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 2000);
}

// Глобальные функции для использования другими модулями
window.appState = appState;
window.elements = elements;
window.formatTime = formatTime;
window.updateChatLastMessage = updateChatLastMessage;
window.scrollToBottom = scrollToBottom;
window.renderChatsList = renderChatsList;
window.setActiveChat = setActiveChat;
window.showNotification = showNotification;
window.closeAllContextMenus = closeAllContextMenus;

document.addEventListener('DOMContentLoaded', initApp);