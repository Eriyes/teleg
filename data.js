// Данные приложения Telegram
const telegramData = {
    // Текущий пользователь
    currentUser: {
        id: 0,
        name: "Александр",
        avatar: "А",
        phone: "+7 (XXX) XXX-XX-XX",
        status: "в сети",
        online: true,
        lastSeen: null
    },

    // Контакты пользователя
    contacts: [
        { id: 1, name: "Алексей Иванов", avatar: "А", phone: "+7 (900) 123-45-67", online: true },
        { id: 2, name: "Мария Петрова", avatar: "М", phone: "+7 (900) 234-56-78", online: false },
        { id: 3, name: "Дмитрий Смирнов", avatar: "Д", phone: "+7 (900) 345-67-89", online: false },
        { id: 4, name: "Екатерина Сидорова", avatar: "Е", phone: "+7 (900) 456-78-90", online: true },
        { id: 5, name: "Иван Козлов", avatar: "И", phone: "+7 (900) 567-89-01", online: true },
        { id: 6, name: "Ольга Николаева", avatar: "О", phone: "+7 (900) 678-90-12", online: false },
        { id: 7, name: "Сергей Васильев", avatar: "С", phone: "+7 (900) 789-01-23", online: true },
        { id: 8, name: "Анна Павлова", avatar: "А", phone: "+7 (900) 890-12-34", online: true }
    ],

    // Список чатов
    chats: [
        {
            id: 1,
            name: "Telegram",
            avatar: "Т",
            lastMessage: "Добро пожаловать в Telegram!",
            time: "10:30",
            unread: 0,
            status: "был(а) недавно",
            type: "channel",
            online: true,
            pinned: true,
            members: [],
            admins: [],
            description: "Официальный канал Telegram",
            messages: [
                { id: 1, text: "Добро пожаловать в Telegram!", time: "10:30", incoming: true, read: true },
                { id: 2, text: "Это демонстрационная веб-версия Telegram с современным интерфейсом", time: "10:31", incoming: true, read: true },
                { id: 3, text: "Вы можете отправлять сообщения, звонить, прикреплять файлы и многое другое", time: "10:32", incoming: true, read: true },
                { id: 4, text: "Привет! Спасибо, интерфейс действительно похож на оригинальный Telegram 😊", time: "10:35", incoming: false, read: true },
                { id: 5, text: "Да, я постарался реализовать все основные функции мессенджера 🚀", time: "10:36", incoming: true, read: true }
            ]
        },
        {
            id: 2,
            name: "Алексей Иванов",
            avatar: "А",
            lastMessage: "Привет! Как дела? 😊",
            time: "09:15",
            unread: 2,
            status: "был(а) в сети 5 минут назад",
            type: "private",
            online: true,
            pinned: true,
            members: [],
            messages: [
                { id: 1, text: "Привет! Как дела? 😊", time: "09:15", incoming: true, read: false },
                { id: 2, text: "Отлично, только что закончил новый проект 🎉", time: "09:20", incoming: false, read: true },
                { id: 3, text: "Круто! Можешь показать? 👀", time: "09:21", incoming: true, read: false }
            ]
        },
        {
            id: 3,
            name: "Работа",
            avatar: null,
            lastMessage: "Завтра собрание в 10:00 📅",
            time: "Пт",
            unread: 1,
            status: "группа, 5 участников",
            type: "group",
            online: true,
            pinned: false,
            members: [1, 2, 3, 4, 5],
            admins: [0, 1],
            description: "Рабочий чат для обсуждения проектов",
            messages: [
                { id: 1, text: "Завтра собрание в 10:00 📅", time: "Пт", incoming: true, read: false },
                { id: 2, text: "Все сотрудники должны присутствовать 👥", time: "Пт", incoming: true, read: true },
                { id: 3, text: "Будет обсуждаться новый проект 🚀", time: "Пт", incoming: true, read: true }
            ]
        },
        {
            id: 4,
            name: "Друзья",
            avatar: null,
            lastMessage: "Кто сегодня вечером свободен? 🎮",
            time: "Чт",
            unread: 0,
            status: "группа, 4 участника",
            type: "group",
            online: true,
            pinned: false,
            members: [1, 3, 5, 7],
            admins: [0],
            description: "Чат для общения с друзьями",
            messages: [
                { id: 1, text: "Кто сегодня вечером свободен? 🎮", time: "Чт", incoming: true, read: true },
                { id: 2, text: "Я свободен после 18:00 👍", time: "Чт", incoming: false, read: true },
                { id: 3, text: "Давайте соберёмся у меня 🏠", time: "Чт", incoming: true, read: true }
            ]
        },
        {
            id: 5,
            name: "Мария Петрова",
            avatar: "М",
            lastMessage: "Встречаемся в 18:00 🕕",
            time: "Вчера",
            unread: 0,
            status: "был(а) в сети 2 часа назад",
            type: "private",
            online: false,
            pinned: false,
            members: [],
            messages: [
                { id: 1, text: "Встречаемся в 18:00 🕕", time: "Вчера", incoming: true, read: true },
                { id: 2, text: "Хорошо, буду вовремя 👍", time: "Вчера", incoming: false, read: true },
                { id: 3, text: "Не забудь документы 📄", time: "Вчера", incoming: true, read: true }
            ]
        }
    ],

    // Следующий ID для нового чата
    nextChatId: 6,

    // Настройки по умолчанию
    settings: {
        theme: "light",
        notifications: true,
        sound: true,
        onlineStatus: true,
        autoDownloadMedia: true,
        fontSize: 16,
        uiScale: 100
    }
};

// Получить контакт по ID
telegramData.getContactById = function(id) {
    return this.contacts.find(contact => contact.id === id);
};

// Получить участников группы по массиву ID
telegramData.getGroupMembers = function(memberIds) {
    return memberIds.map(id => this.getContactById(id) || (id === 0 ? this.currentUser : null)).filter(Boolean);
};

// Получить аватар для группы
telegramData.getGroupAvatar = function(memberIds) {
    const members = this.getGroupMembers(memberIds).slice(0, 4);
    return members.map(m => m.avatar);
};

// Создать новый групповой чат
telegramData.createGroupChat = function(name, memberIds) {
    const newChat = {
        id: this.nextChatId++,
        name: name,
        avatar: null,
        lastMessage: "Группа создана",
        time: "только что",
        unread: 0,
        status: `группа, ${memberIds.length + 1} участников`,
        type: "group",
        online: true,
        pinned: false,
        members: [...memberIds, 0], // Добавляем текущего пользователя
        admins: [0], // Текущий пользователь становится администратором
        description: "",
        messages: [
            {
                id: 1,
                text: `Группа "${name}" создана 🎉`,
                time: "только что",
                incoming: true,
                read: true,
                system: true
            }
        ]
    };
    
    this.chats.unshift(newChat);
    return newChat;
};

// Добавить участников в группу
telegramData.addMembersToGroup = function(chatId, memberIds) {
    const chat = this.chats.find(c => c.id === chatId);
    if (!chat || chat.type !== 'group') return false;
    
    // Добавляем только новых участников
    const newMembers = memberIds.filter(id => !chat.members.includes(id));
    chat.members.push(...newMembers);
    
    // Обновляем статус
    chat.status = `группа, ${chat.members.length} участников`;
    
    // Добавляем системное сообщение
    const newMembersNames = newMembers.map(id => this.getContactById(id)?.name).filter(Boolean);
    if (newMembersNames.length > 0) {
        const message = {
            id: chat.messages.length + 1,
            text: `Добавлены участники: ${newMembersNames.join(', ')} 👥`,
            time: "только что",
            incoming: true,
            read: true,
            system: true
        };
        chat.messages.push(message);
        chat.lastMessage = message.text;
        chat.time = message.time;
    }
    
    return true;
};

// Удалить участника из группы
telegramData.removeMemberFromGroup = function(chatId, memberId) {
    const chat = this.chats.find(c => c.id === chatId);
    if (!chat || chat.type !== 'group') return false;
    
    const memberIndex = chat.members.indexOf(memberId);
    if (memberIndex > -1) {
        chat.members.splice(memberIndex, 1);
        
        // Удаляем из администраторов, если был
        if (chat.admins) {
            const adminIndex = chat.admins.indexOf(memberId);
            if (adminIndex > -1) {
                chat.admins.splice(adminIndex, 1);
            }
        }
        
        // Обновляем статус
        chat.status = `группа, ${chat.members.length} участников`;
        
        return true;
    }
    
    return false;
};

// Назначить администратора
telegramData.makeAdmin = function(chatId, memberId) {
    const chat = this.chats.find(c => c.id === chatId);
    if (!chat || chat.type !== 'group') return false;
    
    if (!chat.admins) chat.admins = [];
    
    if (!chat.admins.includes(memberId)) {
        chat.admins.push(memberId);
        return true;
    }
    
    return false;
};

// Убрать администратора
telegramData.removeAdmin = function(chatId, memberId) {
    const chat = this.chats.find(c => c.id === chatId);
    if (!chat || chat.type !== 'group' || !chat.admins) return false;
    
    const adminIndex = chat.admins.indexOf(memberId);
    if (adminIndex > -1) {
        chat.admins.splice(adminIndex, 1);
        return true;
    }
    
    return false;
};

// Экспорт данных
if (typeof module !== 'undefined' && module.exports) {
    module.exports = telegramData;
}