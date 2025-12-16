// Управление групповым чатом
const GroupManager = {
    currentGroup: null,
    selectedMember: null,
    currentMemberPage: 0,
    membersPerPage: 5,
    totalMemberPages: 0,
    
    init: function() {
        this.elements = {
            groupSettingsModal: document.getElementById('group-settings-modal'),
            groupSettingsClose: document.getElementById('group-settings-close'),
            groupNameInput: document.getElementById('group-name-input'),
            saveGroupName: document.getElementById('save-group-name'),
            groupDescriptionText: document.getElementById('group-description-text'),
            groupDescriptionInput: document.getElementById('group-description-input'),
            editDescription: document.getElementById('edit-description'),
            membersList: document.getElementById('members-list'),
            memberCount: document.getElementById('member-count'),
            
            // Новые элементы для добавления участников
            addMemberOverlayBtn: document.getElementById('add-member-overlay-btn'),
            addMembersOverlay: document.getElementById('add-members-overlay'),
            addMembersOverlayClose: document.getElementById('add-members-overlay-close'),
            addMembersOverlaySearch: document.getElementById('add-members-overlay-search'),
            addMembersOverlayList: document.getElementById('add-members-overlay-list'),
            addMembersOverlaySelected: document.getElementById('add-members-overlay-selected'),
            addMembersOverlayBtn: document.getElementById('add-members-overlay'),
            cancelAddOverlay: document.getElementById('cancel-add-overlay'),
            
            // Навигация участников
            prevMemberBtn: document.getElementById('prev-member'),
            nextMemberBtn: document.getElementById('next-member'),
            scrollIndicator: document.getElementById('scroll-indicator'),
            
            // Меню участника
            memberMenuModal: document.getElementById('member-menu-modal'),
            memberMenuClose: document.getElementById('member-menu-close'),
            memberMenuAvatar: document.getElementById('member-menu-avatar'),
            memberMenuName: document.getElementById('member-menu-name'),
            memberMenuRole: document.getElementById('member-menu-role'),
            makeAdmin: document.getElementById('make-admin'),
            removeAdmin: document.getElementById('remove-admin'),
            removeMember: document.getElementById('remove-member'),
            viewProfile: document.getElementById('view-profile'),
            sendMessage: document.getElementById('send-message'),
            muteMember: document.getElementById('mute-member'),
            
            // Дополнительные кнопки
            changeAvatar: document.getElementById('change-avatar'),
            groupAvatarLarge: document.getElementById('group-avatar-large'),
            inviteLinkBtn: document.getElementById('invite-link-btn'),
            exportChat: document.getElementById('export-chat'),
            notificationsSettings: document.getElementById('notifications-settings'),
            mediaFiles: document.getElementById('media-files'),
            groupLinks: document.getElementById('group-links'),
            leaveGroup: document.getElementById('leave-group'),
            deleteGroup: document.getElementById('delete-group')
        };
        
        this.setupEventListeners();
        this.selectedOverlayMembers = new Set();
    },
    
    setupEventListeners: function() {
        // Закрытие модального окна
        this.elements.groupSettingsClose.addEventListener('click', () => {
            this.elements.groupSettingsModal.classList.remove('active');
        });
        
        // Сохранение названия группы
        this.elements.saveGroupName.addEventListener('click', () => {
            this.saveGroupName();
        });
        
        this.elements.groupNameInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.saveGroupName();
            }
        });
        
        // Редактирование описания
        this.elements.editDescription.addEventListener('click', () => {
            this.toggleDescriptionEdit();
        });
        
        this.elements.groupDescriptionInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
                this.saveDescription();
            }
        });
        
        // Добавление участника через оверлей
        this.elements.addMemberOverlayBtn.addEventListener('click', () => {
            this.openAddMembersOverlay();
        });
        
        // Закрытие оверлея
        this.elements.addMembersOverlayClose.addEventListener('click', () => {
            this.closeAddMembersOverlay();
        });
        
        this.elements.cancelAddOverlay.addEventListener('click', () => {
            this.closeAddMembersOverlay();
        });
        
        this.elements.addMembersOverlay.addEventListener('click', (e) => {
            if (e.target === this.elements.addMembersOverlay) {
                this.closeAddMembersOverlay();
            }
        });
        
        // Добавление участников из оверлея
        this.elements.addMembersOverlayBtn.addEventListener('click', () => {
            this.addMembersFromOverlay();
        });
        
        // Поиск в оверлее
        this.elements.addMembersOverlaySearch.addEventListener('input', (e) => {
            this.filterOverlayContacts(e.target.value);
        });
        
        // Навигация участников
        this.elements.prevMemberBtn.addEventListener('click', () => {
            this.navigateMembers(-1);
        });
        
        this.elements.nextMemberBtn.addEventListener('click', () => {
            this.navigateMembers(1);
        });
        
        // Меню участника
        this.elements.memberMenuClose.addEventListener('click', () => {
            this.elements.memberMenuModal.classList.remove('active');
        });
        
        this.elements.memberMenuModal.addEventListener('click', (e) => {
            if (e.target === this.elements.memberMenuModal) {
                this.elements.memberMenuModal.classList.remove('active');
            }
        });
        
        // Управление участниками
        this.elements.makeAdmin.addEventListener('click', () => {
            this.changeMemberRole('admin');
        });
        
        this.elements.removeAdmin.addEventListener('click', () => {
            this.changeMemberRole('member');
        });
        
        this.elements.removeMember.addEventListener('click', () => {
            this.removeMemberFromGroup();
        });
        
        this.elements.viewProfile.addEventListener('click', () => {
            this.viewMemberProfile();
        });
        
        this.elements.sendMessage.addEventListener('click', () => {
            this.sendMessageToMember();
        });
        
        this.elements.muteMember.addEventListener('click', () => {
            this.muteMember();
        });
        
        // Смена аватара
        this.elements.changeAvatar.addEventListener('click', () => {
            this.changeGroupAvatar();
        });
        
        // Дополнительные кнопки
        this.elements.inviteLinkBtn.addEventListener('click', () => {
            this.generateInviteLink();
        });
        
        this.elements.exportChat.addEventListener('click', () => {
            this.exportChat();
        });
        
        this.elements.notificationsSettings.addEventListener('click', () => {
            this.openNotificationsSettings();
        });
        
        this.elements.mediaFiles.addEventListener('click', () => {
            this.openMediaFiles();
        });
        
        this.elements.groupLinks.addEventListener('click', () => {
            this.openGroupLinks();
        });
        
        // Выход из группы
        this.elements.leaveGroup.addEventListener('click', () => {
            this.leaveGroup();
        });
        
        // Удаление группы
        this.elements.deleteGroup.addEventListener('click', () => {
            this.deleteGroup();
        });
    },
    
    openGroupSettings: function(chat) {

        this.currentGroup = chat;
        this.currentMemberPage = 0;

        // Обновляем UI с новыми классами
        const modal = this.elements.groupSettingsModal;
        modal.classList.add('active');
        
        // Изменяем классы для использования новых стилей
        modal.querySelector('.modal-content').classList.add('group-settings-container');
        modal.querySelector('.group-info-section').classList.add('group-settings-header');
        
        // Обновляем данные группы
        this.elements.groupNameInput.value = chat.name;
        this.elements.groupDescriptionText.textContent = chat.description || 'Нет описания';
        this.elements.groupDescriptionInput.value = chat.description || '';
        this.elements.memberCount.textContent = chat.members.length;
        
        // Обновляем аватар
        this.updateGroupAvatar();
        
        // Рендерим список участников с пагинацией
        this.calculatePagination();
        this.renderMembersList();
        this.updateNavigationButtons();
        
        // Показываем модальное окно
        this.elements.groupSettingsModal.classList.add('active');
    },
    
    calculatePagination: function() {
        if (!this.currentGroup) return;
        
        const totalMembers = this.currentGroup.members.length;
        this.totalMemberPages = Math.ceil(totalMembers / this.membersPerPage);
        
        // Обновляем индикатор прокрутки
        this.updateScrollIndicator();
    },
    
    updateScrollIndicator: function() {
        this.elements.scrollIndicator.innerHTML = '';
        
        for (let i = 0; i < this.totalMemberPages; i++) {
            const dot = document.createElement('div');
            dot.className = `scroll-dot ${i === this.currentMemberPage ? 'active' : ''}`;
            dot.dataset.page = i;
            
            dot.addEventListener('click', () => {
                this.currentMemberPage = i;
                this.renderMembersList();
                this.updateNavigationButtons();
                this.updateScrollIndicator();
            });
            
            this.elements.scrollIndicator.appendChild(dot);
        }
    },
    
    updateGroupAvatar: function() {
        if (!this.currentGroup) return;
        
        const avatarElement = this.elements.groupAvatarLarge;
        const colors = AvatarGenerator.getColorForName(this.currentGroup.name);
        
        avatarElement.style.background = `linear-gradient(135deg, ${colors[0]}, ${colors[1]})`;
        avatarElement.textContent = this.currentGroup.name.charAt(0).toUpperCase();
    },
    
    renderMembersList: function() {
        if (!this.currentGroup) return;
        
        this.elements.membersList.innerHTML = '';
        
        const members = telegramData.getGroupMembers(this.currentGroup.members);
        
        // Рассчитываем, каких участников показывать на текущей странице
        const startIndex = this.currentMemberPage * this.membersPerPage;
        const endIndex = Math.min(startIndex + this.membersPerPage, members.length);
        const currentPageMembers = members.slice(startIndex, endIndex);
        
        currentPageMembers.forEach(member => {
            const isMe = member.id === 0;
            const isAdmin = this.currentGroup.admins?.includes(member.id) || false;
            const isOwner = member.id === 0; // Владелец - текущий пользователь
            
            const memberItem = document.createElement('div');
            memberItem.className = `member-item ${isMe ? 'me' : ''}`;
            memberItem.dataset.memberId = member.id;
            
            const avatar = AvatarGenerator.createAvatarElement(member.name);
            avatar.style.width = '40px';
            avatar.style.height = '40px';
            avatar.style.fontSize = '16px';
            
            const memberDetails = document.createElement('div');
            memberDetails.className = 'member-details';
            
            const memberName = document.createElement('div');
            memberName.className = 'member-name';
            memberName.textContent = isMe ? 'Вы' : member.name;
            
            const memberRole = document.createElement('div');
            memberRole.className = 'member-role';
            
            if (isOwner) {
                const ownerBadge = document.createElement('span');
                ownerBadge.className = 'role-badge owner';
                ownerBadge.textContent = 'Владелец';
                memberRole.appendChild(ownerBadge);
            } else if (isAdmin) {
                const adminBadge = document.createElement('span');
                adminBadge.className = 'role-badge admin';
                adminBadge.textContent = 'Админ';
                memberRole.appendChild(adminBadge);
            } else {
                memberRole.textContent = 'Участник';
            }
            
            memberDetails.appendChild(memberName);
            memberDetails.appendChild(memberRole);
            
            const memberActions = document.createElement('div');
            memberActions.className = 'member-actions';
            
            if (!isMe) {
                const menuBtn = document.createElement('button');
                menuBtn.className = 'member-action-btn';
                menuBtn.innerHTML = '<i class="fas fa-ellipsis-v"></i>';
                menuBtn.title = 'Действия';
                
                menuBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.openMemberMenu(member, isAdmin);
                });
                
                memberActions.appendChild(menuBtn);
            } else {
                const ownerBadge = document.createElement('span');
                ownerBadge.className = 'role-badge owner';
                ownerBadge.textContent = 'Вы';
                memberActions.appendChild(ownerBadge);
            }
            
            memberItem.appendChild(avatar);
            memberItem.appendChild(memberDetails);
            memberItem.appendChild(memberActions);
            
            this.elements.membersList.appendChild(memberItem);
        });
    },
    
    updateNavigationButtons: function() {
        // Показываем/скрываем кнопки навигации
        this.elements.prevMemberBtn.classList.toggle('hidden', this.currentMemberPage === 0);
        this.elements.nextMemberBtn.classList.toggle('hidden', this.currentMemberPage >= this.totalMemberPages - 1);
    },
    
    navigateMembers: function(direction) {
        const newPage = this.currentMemberPage + direction;
        
        if (newPage >= 0 && newPage < this.totalMemberPages) {
            this.currentMemberPage = newPage;
            this.renderMembersList();
            this.updateNavigationButtons();
            this.updateScrollIndicator();
            
            // Плавная прокрутка к верху списка
            this.elements.membersList.scrollTop = 0;
        }
    },
    
    openMemberMenu: function(member, isAdmin) {
        this.selectedMember = member;
        
        this.elements.memberMenuName.textContent = member.name;
        
        // Обновляем аватар в меню
        const colors = AvatarGenerator.getColorForName(member.name);
        this.elements.memberMenuAvatar.style.background = `linear-gradient(135deg, ${colors[0]}, ${colors[1]})`;
        this.elements.memberMenuAvatar.textContent = member.name.charAt(0).toUpperCase();
        
        // Обновляем роль в меню
        if (member.id === 0) {
            this.elements.memberMenuRole.textContent = 'Владелец группы';
        } else if (isAdmin) {
            this.elements.memberMenuRole.textContent = 'Администратор';
        } else {
            this.elements.memberMenuRole.textContent = 'Участник';
        }
        
        // Показываем/скрываем кнопки в зависимости от роли
        if (member.id === 0) {
            // Для владельца скрываем все кнопки управления
            this.elements.makeAdmin.style.display = 'none';
            this.elements.removeAdmin.style.display = 'none';
            this.elements.removeMember.style.display = 'none';
            this.elements.muteMember.style.display = 'none';
        } else {
            // Для обычных участников и админов
            this.elements.makeAdmin.style.display = isAdmin ? 'none' : 'flex';
            this.elements.removeAdmin.style.display = isAdmin ? 'flex' : 'none';
            this.elements.removeMember.style.display = 'flex';
            this.elements.muteMember.style.display = 'flex';
        }
        
        // Всегда показываем профиль и сообщение
        this.elements.viewProfile.style.display = 'flex';
        this.elements.sendMessage.style.display = 'flex';
        
        this.elements.memberMenuModal.classList.add('active');
    },
    
    openAddMembersOverlay: function() {
        // Очищаем предыдущий выбор
        this.selectedOverlayMembers.clear();
        this.elements.addMembersOverlaySelected.innerHTML = '';
        this.elements.addMembersOverlaySearch.value = '';
        
        // Рендерим список контактов
        this.renderOverlayContacts();
        
        // Показываем оверлей поверх настроек
        this.elements.addMembersOverlay.classList.add('active');
    },
    
    closeAddMembersOverlay: function() {
        this.elements.addMembersOverlay.classList.remove('active');
        this.selectedOverlayMembers.clear();
        this.elements.addMembersOverlaySelected.innerHTML = '';
    },
    
    renderOverlayContacts: function() {
        this.elements.addMembersOverlayList.innerHTML = '';
        
        // Получаем контакты, которые ещё не в группе
        const currentMemberIds = new Set(this.currentGroup.members);
        const availableContacts = telegramData.contacts.filter(contact => 
            !currentMemberIds.has(contact.id)
        );
        
        if (availableContacts.length === 0) {
            const emptyState = document.createElement('div');
            emptyState.className = 'empty-state';
            emptyState.style.padding = '20px';
            emptyState.innerHTML = `
                <div class="empty-state-icon">👥</div>
                <div class="empty-state-title">Нет доступных контактов</div>
                <div class="empty-state-description">Все контакты уже добавлены в группу</div>
            `;
            this.elements.addMembersOverlayList.appendChild(emptyState);
            return;
        }
        
        availableContacts.forEach(contact => {
            const contactItem = document.createElement('div');
            contactItem.className = 'contact-item';
            contactItem.dataset.contactId = contact.id;
            
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.className = 'contact-checkbox';
            checkbox.checked = this.selectedOverlayMembers.has(contact.id);
            
            const contactInfo = document.createElement('div');
            contactInfo.className = 'contact-info';
            
            const avatar = AvatarGenerator.createAvatarElement(contact.name);
            avatar.style.width = '40px';
            avatar.style.height = '40px';
            avatar.style.fontSize = '16px';
            
            const contactDetails = document.createElement('div');
            contactDetails.className = 'contact-details';
            
            const contactName = document.createElement('div');
            contactName.className = 'contact-name';
            contactName.textContent = contact.name;
            
            const contactPhone = document.createElement('div');
            contactPhone.className = 'contact-phone';
            contactPhone.textContent = contact.phone;
            
            contactDetails.appendChild(contactName);
            contactDetails.appendChild(contactPhone);
            
            contactInfo.appendChild(avatar);
            contactInfo.appendChild(contactDetails);
            
            contactItem.appendChild(checkbox);
            contactItem.appendChild(contactInfo);
            
            checkbox.addEventListener('change', () => {
                if (checkbox.checked) {
                    this.selectedOverlayMembers.add(contact.id);
                } else {
                    this.selectedOverlayMembers.delete(contact.id);
                }
                this.updateOverlaySelectedContacts();
            });
            
            this.elements.addMembersOverlayList.appendChild(contactItem);
        });
    },
    
    filterOverlayContacts: function(query) {
        const contactItems = this.elements.addMembersOverlayList.querySelectorAll('.contact-item');
        const searchTerm = query.toLowerCase().trim();
        
        contactItems.forEach(item => {
            const contactName = item.querySelector('.contact-name').textContent.toLowerCase();
            const contactPhone = item.querySelector('.contact-phone').textContent.toLowerCase();
            
            if (contactName.includes(searchTerm) || contactPhone.includes(searchTerm) || searchTerm === '') {
                item.style.display = 'flex';
            } else {
                item.style.display = 'none';
            }
        });
    },
    
    updateOverlaySelectedContacts: function() {
        this.elements.addMembersOverlaySelected.innerHTML = '';
        
        this.selectedOverlayMembers.forEach(contactId => {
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
                this.selectedOverlayMembers.delete(contactId);
                this.updateOverlaySelectedContacts();
                // Снимаем галочку в списке
                const checkbox = document.querySelector(`[data-contact-id="${contactId}"] .contact-checkbox`);
                if (checkbox) checkbox.checked = false;
            });
            
            selectedContact.appendChild(nameSpan);
            selectedContact.appendChild(removeBtn);
            this.elements.addMembersOverlaySelected.appendChild(selectedContact);
        });
    },
    
    addMembersFromOverlay: function() {
        if (this.selectedOverlayMembers.size === 0) {
            this.showNotification('Выберите участников для добавления', 'warning');
            return;
        }
        
        const memberIds = Array.from(this.selectedOverlayMembers);
        const success = telegramData.addMembersToGroup(this.currentGroup.id, memberIds);
        
        if (success) {
            // Закрываем оверлей
            this.closeAddMembersOverlay();
            
            // Обновляем интерфейс
            this.elements.memberCount.textContent = this.currentGroup.members.length;
            this.calculatePagination();
            this.renderMembersList();
            this.updateNavigationButtons();
            this.updateScrollIndicator();
            
            this.showNotification('Участники успешно добавлены');
        }
    },
    
    saveGroupName: function() {
        if (!this.currentGroup) return;
        
        const newName = this.elements.groupNameInput.value.trim();
        if (!newName) {
            this.showNotification('Введите название группы', 'warning');
            return;
        }
        
        if (newName === this.currentGroup.name) return;
        
        // Обновляем название группы
        this.currentGroup.name = newName;
        
        // Обновляем UI
        updateChatHeader(this.currentGroup);
        renderChatsList();
        this.updateGroupAvatar();
        
        // Добавляем системное сообщение
        this.addSystemMessage(`Название группы изменено на "${newName}"`);
        
        // Показываем уведомление
        this.showNotification('Название группы обновлено');
    },
    
    toggleDescriptionEdit: function() {
        const isEditing = this.elements.groupDescriptionInput.style.display !== 'none';
        
        if (isEditing) {
            this.saveDescription();
        } else {
            this.elements.groupDescriptionText.style.display = 'none';
            this.elements.groupDescriptionInput.style.display = 'block';
            this.elements.groupDescriptionInput.focus();
            this.elements.editDescription.textContent = 'Сохранить';
        }
    },
    
    saveDescription: function() {
        if (!this.currentGroup) return;
        
        const newDescription = this.elements.groupDescriptionInput.value.trim();
        this.currentGroup.description = newDescription;
        
        this.elements.groupDescriptionText.textContent = newDescription || 'Нет описания';
        this.elements.groupDescriptionText.style.display = 'block';
        this.elements.groupDescriptionInput.style.display = 'none';
        this.elements.editDescription.textContent = 'Изменить';
        
        if (newDescription) {
            this.addSystemMessage('Описание группы обновлено');
            this.showNotification('Описание обновлено');
        }
    },
    
    changeMemberRole: function(newRole) {
        if (!this.currentGroup || !this.selectedMember) return;
        
        if (newRole === 'admin') {
            if (telegramData.makeAdmin(this.currentGroup.id, this.selectedMember.id)) {
                this.addSystemMessage(`${this.selectedMember.name} назначен администратором`);
            }
        } else {
            if (telegramData.removeAdmin(this.currentGroup.id, this.selectedMember.id)) {
                this.addSystemMessage(`${this.selectedMember.name} больше не администратор`);
            }
        }
        
        // Обновляем UI
        this.renderMembersList();
        this.elements.memberMenuModal.classList.remove('active');
        
        this.showNotification('Роль участника изменена');
    },
    
    removeMemberFromGroup: function() {
        if (!this.currentGroup || !this.selectedMember) return;
        
        if (confirm(`Вы действительно хотите исключить ${this.selectedMember.name} из группы?`)) {
            if (telegramData.removeMemberFromGroup(this.currentGroup.id, this.selectedMember.id)) {
                // Добавляем системное сообщение
                this.addSystemMessage(`${this.selectedMember.name} исключён из группы`);
                
                // Обновляем UI
                this.elements.memberCount.textContent = this.currentGroup.members.length;
                this.calculatePagination();
                this.renderMembersList();
                this.updateNavigationButtons();
                this.updateScrollIndicator();
                
                this.elements.memberMenuModal.classList.remove('active');
                
                this.showNotification('Участник исключён');
            }
        }
    },
    
    viewMemberProfile: function() {
        if (!this.selectedMember) return;
        
        alert(`Профиль ${this.selectedMember.name}\nТелефон: ${this.selectedMember.phone}`);
        this.elements.memberMenuModal.classList.remove('active');
    },
    
    sendMessageToMember: function() {
        if (!this.selectedMember) return;
        
        // Ищем существующий чат с этим пользователем
        const existingChat = telegramData.chats.find(chat => 
            chat.type === 'private' && 
            chat.members.includes(this.selectedMember.id)
        );
        
        if (existingChat) {
            // Переходим в существующий чат
            setActiveChat(existingChat.id);
            this.elements.groupSettingsModal.classList.remove('active');
            this.elements.memberMenuModal.classList.remove('active');
        } else {
            alert(`Начните диалог с ${this.selectedMember.name}`);
            this.elements.memberMenuModal.classList.remove('active');
        }
    },
    
    muteMember: function() {
        if (!this.selectedMember) return;
        
        if (confirm(`Заглушить уведомления от ${this.selectedMember.name}?`)) {
            this.showNotification(`${this.selectedMember.name} заглушен`);
            this.elements.memberMenuModal.classList.remove('active');
        }
    },
    
    changeGroupAvatar: function() {
        // В реальном приложении здесь была бы загрузка файла
        // Для демо просто меняем цвет
        if (!this.currentGroup) return;
        
        const colors = AvatarGenerator.getColorForName(this.currentGroup.name + Date.now());
        this.elements.groupAvatarLarge.style.background = `linear-gradient(135deg, ${colors[0]}, ${colors[1]})`;
        
        this.showNotification('Аватар обновлён');
    },
    
    generateInviteLink: function() {
        if (!this.currentGroup) return;
        
        // Генерируем случайную ссылку-приглашение
        const inviteCode = Math.random().toString(36).substring(2, 10).toUpperCase();
        const inviteLink = `https://t.me/joinchat/${inviteCode}`;
        
        navigator.clipboard.writeText(inviteLink)
            .then(() => {
                this.showNotification('Ссылка-приглашение скопирована в буфер обмена');
            })
            .catch(() => {
                prompt('Скопируйте ссылку-приглашение:', inviteLink);
            });
    },
    
    exportChat: function() {
        this.showNotification('Экспорт чата начат. Файл будет готов через несколько секунд.', 'info');
    },
    
    openNotificationsSettings: function() {
        this.showNotification('Настройки уведомлений открыты', 'info');
    },
    
    openMediaFiles: function() {
        this.showNotification('Медиафайлы группы открыты', 'info');
    },
    
    openGroupLinks: function() {
        this.showNotification('Ссылки группы открыты', 'info');
    },
    
    leaveGroup: function() {
        if (!this.currentGroup) return;
        
        if (confirm('Вы действительно хотите покинуть группу?')) {
            if (telegramData.removeMemberFromGroup(this.currentGroup.id, 0)) {
                // Добавляем системное сообщение
                this.addSystemMessage('Вы покинули группу');
                
                // Закрываем настройки
                this.elements.groupSettingsModal.classList.remove('active');
                
                // Если группа пуста, удаляем её
                if (this.currentGroup.members.length === 0) {
                    const chatIndex = telegramData.chats.findIndex(c => c.id === this.currentGroup.id);
                    if (chatIndex > -1) {
                        telegramData.chats.splice(chatIndex, 1);
                    }
                }
                
                // Возвращаемся к списку чатов
                if (appState.currentChatId === this.currentGroup.id) {
                    setActiveChat(telegramData.chats[0]?.id || 1);
                }
                
                renderChatsList();
                
                this.showNotification('Вы покинули группу');
            }
        }
    },
    
    deleteGroup: function() {
        if (!this.currentGroup) return;
        
        if (confirm('Вы действительно хотите удалить группу? Это действие нельзя отменить.')) {
            const chatIndex = telegramData.chats.findIndex(c => c.id === this.currentGroup.id);
            if (chatIndex > -1) {
                telegramData.chats.splice(chatIndex, 1);
                
                // Закрываем настройки
                this.elements.groupSettingsModal.classList.remove('active');
                
                // Возвращаемся к списку чатов
                if (appState.currentChatId === this.currentGroup.id) {
                    setActiveChat(telegramData.chats[0]?.id || 1);
                }
                
                renderChatsList();
                
                this.showNotification('Группа удалена');
            }
        }
    },
    
    addSystemMessage: function(text) {
        if (!this.currentGroup) return;
        
        const now = new Date();
        const time = formatTime(now);
        
        const systemMessage = {
            id: appState.messageIdCounter++,
            text: text,
            time: time,
            incoming: true,
            read: true,
            system: true
        };
        
        this.currentGroup.messages.push(systemMessage);
        updateChatLastMessage(this.currentGroup, text, time);
        
        // Если этот чат активен, обновляем сообщения
        if (appState.currentChatId === this.currentGroup.id) {
            renderMessages(this.currentGroup.messages);
            scrollToBottom();
        }
        
        renderChatsList();
    },
    
    showNotification: function(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        
        // Разные цвета для разных типов уведомлений
        let bgColor = 'var(--primary)';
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
            border-radius: var(--radius);
            box-shadow: var(--shadow-lg);
            z-index: 10000;
            animation: slideDown 0.3s ease-out;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideUp 0.3s ease-out';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 2000);
    }
};