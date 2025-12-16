// Генерация красивых аватаров
const AvatarGenerator = {
    // Цветовые палитры для аватаров (Apple стиль)
    colorPalettes: [
        ['#FF6B6B', '#FF8E8E'], // Красный
        ['#4ECDC4', '#6DE4DC'], // Бирюзовый
        ['#FFD166', '#FFDE8A'], // Жёлтый
        ['#06D6A0', '#4CE4B5'], // Зелёный
        ['#118AB2', '#4CAFCF'], // Синий
        ['#EF476F', '#F36F90'], // Розовый
        ['#7209B7', '#9D4EDD'], // Фиолетовый
        ['#FB5607', '#FF7B3D'], // Оранжевый
    ],

    // Градиенты для групповых чатов
    groupGradients: [
        ['#34C759', '#30D158'], // Зелёный
        ['#5856D6', '#5AC8FA'], // Синий-голубой
        ['#FF2D55', '#FF375F'], // Розовый
        ['#FF9500', '#FF9F0A'], // Оранжевый
        ['#AF52DE', '#BF5AF2'], // Фиолетовый
    ],

    // Генерация цвета на основе первой буквы имени
    getColorForName: function(name) {
        if (!name) return this.colorPalettes[0];
        const firstLetter = name.charAt(0).toUpperCase();
        const index = firstLetter.charCodeAt(0) % this.colorPalettes.length;
        return this.colorPalettes[index];
    },

    // Генерация градиента для группы
    getGroupGradient: function(memberCount) {
        const index = memberCount % this.groupGradients.length;
        return this.groupGradients[index];
    },

    // Создание элемента аватара
    createAvatarElement: function(name, isGroup = false, members = []) {
        const avatar = document.createElement('div');
        
        if (isGroup && members.length > 1) {
            return this.createGroupAvatar(members);
        }
        
        const colors = this.getColorForName(name);
        const firstLetter = name ? name.charAt(0).toUpperCase() : '?';
        
        avatar.className = 'avatar-img';
        avatar.style.cssText = `
            background: linear-gradient(135deg, ${colors[0]}, ${colors[1]});
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: 600;
            font-size: 20px;
            border-radius: 12px;
            width: 56px;
            height: 56px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        `;
        
        avatar.textContent = firstLetter;
        return avatar;
    },

    // Создание аватара для группы
    createGroupAvatar: function(members) {
        const container = document.createElement('div');
        container.className = 'group-avatar';
        container.style.cssText = `
            position: relative;
            width: 56px;
            height: 56px;
            flex-shrink: 0;
        `;

        // Берем максимум 4 участника для отображения
        const displayMembers = members.slice(0, 4);
        
        // Позиции для маленьких аватаров
        const positions = [
            { top: '0', left: '0', size: '38px' },
            { top: '0', right: '0', size: '38px' },
            { bottom: '0', left: '0', size: '38px' },
            { bottom: '0', right: '0', size: '38px' }
        ];

        displayMembers.forEach((member, index) => {
            if (index < positions.length) {
                const colors = this.getColorForName(member.name);
                const avatar = document.createElement('div');
                avatar.className = 'avatar-img';
                avatar.style.cssText = `
                    position: absolute;
                    ${positions[index].top ? `top: ${positions[index].top};` : ''}
                    ${positions[index].bottom ? `bottom: ${positions[index].bottom};` : ''}
                    ${positions[index].left ? `left: ${positions[index].left};` : ''}
                    ${positions[index].right ? `right: ${positions[index].right};` : ''}
                    width: ${positions[index].size};
                    height: ${positions[index].size};
                    background: linear-gradient(135deg, ${colors[0]}, ${colors[1]});
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    font-weight: 600;
                    font-size: 16px;
                    border-radius: 8px;
                    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
                `;
                avatar.textContent = member.avatar || member.name.charAt(0).toUpperCase();
                container.appendChild(avatar);
            }
        });

        return container;
    },

    // Обновление аватара элемента
    updateAvatarElement: function(element, name, isGroup = false, members = []) {
        const newAvatar = this.createAvatarElement(name, isGroup, members);
        element.parentNode.replaceChild(newAvatar, element);
        return newAvatar;
    }
};

// Экспорт
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AvatarGenerator;
}