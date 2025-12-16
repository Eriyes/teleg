// Голосовые сообщения - ИСПРАВЛЕННАЯ ВЕРСИЯ v3
const VoiceRecorder = {
    isRecording: false,
    isLocked: false,
    recorder: null,
    audioChunks: [],
    recordingStart: null,
    timer: null,
    waveformInterval: null,
    currentAudio: null,
    audioContext: null,
    analyser: null,
    mediaStream: null,
    currentAudioElements: new Map(),
    currentPlaybackId: null,
    hasMicrophonePermission: false,
    startY: 0,
    isSwiping: false,
    isRequestingPermission: false,
    lastVoiceMessageId: null,
    elements: {},
    
    init: function() {
        this.elements = {
            voiceRecorder: document.getElementById('voice-recorder'),
            voiceToggle: document.getElementById('voice-toggle'),
            voiceCancel: document.getElementById('voice-cancel'),
            voiceDelete: document.getElementById('voice-delete'),
            voiceSend: document.getElementById('voice-send'),
            recordingTime: document.getElementById('recording-time'),
            recordDuration: document.getElementById('record-duration'),
            voiceWaveform: document.getElementById('voice-waveform'),
            voiceLockHint: document.getElementById('voice-lock-hint'),
            messageInput: document.getElementById('message-input'),
            sendButton: document.getElementById('send-button'),
            voiceCall: document.getElementById('voice-call'),
            videoCall: document.getElementById('video-call'),
            chatSearch: document.getElementById('chat-search')
        };

        // Проверяем, что все элементы найдены
        for (const [key, element] of Object.entries(this.elements)) {
            if (!element && key !== 'voiceCall' && key !== 'videoCall' && key !== 'chatSearch') {
                console.error(`Element not found: ${key}`);
                return;
            }
        }
        
        this.createRecordIndicator();
        this.setupEventListeners();
        console.log('VoiceRecorder инициализирован');
        this.preloadMicrophonePermission();
    },
    
    preloadMicrophonePermission: function() {
        if (!this.hasMicrophonePermission && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            console.log('Предварительная загрузка разрешения микрофона...');
            
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            
            if (audioContext.state === 'suspended') {
                audioContext.resume().then(() => {
                    console.log('AudioContext активирован для предварительного разрешения');
                });
            }
            
            const requestPermission = () => {
                if (!this.hasMicrophonePermission) {
                    navigator.mediaDevices.getUserMedia({ audio: true })
                        .then(stream => {
                            stream.getTracks().forEach(track => track.stop());
                            this.hasMicrophonePermission = true;
                            console.log('Предварительное разрешение на микрофон получено');
                            audioContext.close();
                        })
                        .catch(error => {
                            console.log('Предварительное разрешение не получено:', error.message);
                            audioContext.close();
                        });
                }
            };
            
            setTimeout(requestPermission, 1000);
        }
    },
    
    createRecordIndicator: function() {
        // Удаляем старый индикатор если есть
        const oldIndicator = document.querySelector('.voice-record-indicator');
        if (oldIndicator) {
            oldIndicator.remove();
        }
        
        this.recordIndicator = document.createElement('div');
        this.recordIndicator.className = 'voice-record-indicator';
        this.recordIndicator.innerHTML = `
            <div class="recording-icon">
                <i class="fas fa-microphone"></i>
            </div>
            <div class="recording-text">Запись голосового сообщения</div>
            <div class="recording-time" id="indicator-time">0:00</div>
            <div class="recording-hint">Отпустите кнопку для отправки, потяните вверх для фиксации</div>
        `;
        document.body.appendChild(this.recordIndicator);
    },
    
    setupEventListeners: function() {
        let isMouseDown = false;
        let touchStartTime = 0;
        
        // Используем глобальные элементы
        const globalElements = window.elements || {};
        
        if (globalElements.voiceCall) {
            globalElements.voiceCall.addEventListener('click', (e) => {
                e.stopPropagation();
                if (window.appState && window.appState.isProcessingCall) return;
                if (window.appState) window.appState.isProcessingCall = true;
                alert('Голосовой звонок');
                setTimeout(() => { 
                    if (window.appState) window.appState.isProcessingCall = false; 
                }, 1000);
            });
        }

        if (globalElements.videoCall) {
            globalElements.videoCall.addEventListener('click', (e) => {
                e.stopPropagation();
                if (window.appState && window.appState.isProcessingCall) return;
                if (window.appState) window.appState.isProcessingCall = true;
                alert('Видеозвонок');
                setTimeout(() => { 
                    if (window.appState) window.appState.isProcessingCall = false; 
                }, 1000);
            });
        }

        if (globalElements.chatSearch) {
            globalElements.chatSearch.addEventListener('click', (e) => {
                e.stopPropagation();
                alert('Поиск в чате');
            });
        }

        this.elements.voiceToggle.addEventListener('mousedown', (e) => {
            if (e.button === 0 && !this.isRecording && !isMouseDown) {
                e.preventDefault();
                isMouseDown = true;
                this.startRecording();
            }
        });
        
        this.elements.voiceToggle.addEventListener('touchstart', (e) => {
            if (!this.isRecording && !touchStartTime) {
                e.preventDefault();
                touchStartTime = Date.now();
                this.startRecording();
            }
        });
        
        document.addEventListener('mouseup', (e) => {
            if (e.button === 0 && isMouseDown) {
                isMouseDown = false;
                if (this.isRecording && !this.isLocked) {
                    e.preventDefault();
                    this.stopRecording();
                }
            }
        });
        
        document.addEventListener('touchend', (e) => {
            if (touchStartTime && this.isRecording && !this.isLocked) {
                e.preventDefault();
                this.stopRecording();
                touchStartTime = 0;
            }
        });
        
        document.addEventListener('mouseleave', (e) => {
            if (isMouseDown && this.isRecording && !this.isLocked) {
                this.stopRecording();
                isMouseDown = false;
            }
        });
        
        this.setupSwipeEvents();
        
        this.elements.voiceCancel.addEventListener('click', () => this.cancelRecording());
        this.elements.voiceDelete.addEventListener('click', () => this.deleteRecording());
        this.elements.voiceSend.addEventListener('click', () => this.sendRecording());
        
        console.log('Обработчики событий настроены');
    },
    
    setupSwipeEvents: function() {
        this.recordIndicator.addEventListener('touchstart', (e) => {
            if (this.isRecording) {
                this.startY = e.touches[0].clientY;
                this.isSwiping = true;
                this.recordIndicator.querySelector('.recording-hint').classList.add('swiping');
            }
        });
        
        this.recordIndicator.addEventListener('touchmove', (e) => {
            if (this.isRecording && this.isSwiping && !this.isLocked) {
                const currentY = e.touches[0].clientY;
                const diff = this.startY - currentY;
                
                if (diff > 30 && diff < 80) {
                    this.recordIndicator.querySelector('.recording-hint').textContent = 
                        'Потяните выше для фиксации записи';
                    this.recordIndicator.querySelector('.recording-hint').classList.add('swipe-hint');
                }
                
                if (diff > 80) {
                    this.lockRecording();
                    this.isSwiping = false;
                    this.recordIndicator.querySelector('.recording-hint').classList.remove('swipe-hint');
                }
            }
        });
        
        this.recordIndicator.addEventListener('touchend', () => {
            this.isSwiping = false;
            this.recordIndicator.querySelector('.recording-hint').classList.remove('swiping', 'swipe-hint');
        });
        
        this.recordIndicator.addEventListener('mousedown', (e) => {
            if (this.isRecording && e.button === 0) {
                this.startY = e.clientY;
                this.isSwiping = true;
                this.recordIndicator.querySelector('.recording-hint').classList.add('swiping');
            }
        });
        
        this.recordIndicator.addEventListener('mousemove', (e) => {
            if (this.isRecording && this.isSwiping && !this.isLocked && e.buttons === 1) {
                const currentY = e.clientY;
                const diff = this.startY - currentY;
                
                if (diff > 30 && diff < 80) {
                    this.recordIndicator.querySelector('.recording-hint').textContent = 
                        'Потяните выше для фиксации записи';
                    this.recordIndicator.querySelector('.recording-hint').classList.add('swipe-hint');
                }
                
                if (diff > 80) {
                    this.lockRecording();
                    this.isSwiping = false;
                    this.recordIndicator.querySelector('.recording-hint').classList.remove('swipe-hint');
                }
            }
        });
        
        this.recordIndicator.addEventListener('mouseup', () => {
            this.isSwiping = false;
            this.recordIndicator.querySelector('.recording-hint').classList.remove('swiping', 'swipe-hint');
        });
    },
    
    async requestMicrophonePermission() {
        if (this.hasMicrophonePermission) {
            return true;
        }
        
        if (this.isRequestingPermission) {
            return new Promise((resolve) => {
                const checkInterval = setInterval(() => {
                    if (this.hasMicrophonePermission) {
                        clearInterval(checkInterval);
                        resolve(true);
                    } else if (!this.isRequestingPermission) {
                        clearInterval(checkInterval);
                        resolve(false);
                    }
                }, 100);
            });
        }
        
        this.isRequestingPermission = true;
        
        try {
            console.log('Запрашиваем разрешение на микрофон...');
            
            this.showNotification('Запрашиваем доступ к микрофону...', 'info');
            
            const stream = await navigator.mediaDevices.getUserMedia({ 
                audio: true
            });
            
            stream.getTracks().forEach(track => {
                track.stop();
                track.enabled = false;
            });
            
            this.hasMicrophonePermission = true;
            this.isRequestingPermission = false;
            
            this.showNotification('Доступ к микрофону разрешён', 'success');
            console.log('Разрешение на микрофон получено');
            return true;
            
        } catch (error) {
            this.isRequestingPermission = false;
            console.error('Ошибка доступа к микрофону:', error);
            this.handleMicrophoneError(error);
            return false;
        }
    },
    
    handleMicrophoneError: function(error) {
        let errorMessage = 'Не удалось получить доступ к микрофону';
        if (error.name === 'NotAllowedError') {
            errorMessage = 'Доступ к микрофону запрещен. Разрешите доступ в настройках браузера';
        } else if (error.name === 'NotFoundError') {
            errorMessage = 'Микрофон не найден';
        } else if (error.name === 'NotSupportedError') {
            errorMessage = 'Ваш браузер не поддерживает запись аудио';
        }
        
        this.showNotification(errorMessage, 'error');
        
        if (this.recordIndicator.classList.contains('active')) {
            this.recordIndicator.classList.remove('active');
        }
        
        this.resetUI();
    },
    
    async startRecording() {
        try {
            if (this.isRecording) {
                console.log('Запись уже идет');
                return;
            }
            
            console.log('Начинаем запись...');
            
            const hasPermission = await this.requestMicrophonePermission();
            if (!hasPermission) {
                console.log('Нет разрешения на микрофон');
                this.showNotification('Не удалось получить доступ к микрофону', 'error');
                return;
            }
            
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
                throw new Error('Ваш браузер не поддерживает запись аудио');
            }
            
            console.log('Получаем доступ к микрофону...');
            this.mediaStream = await navigator.mediaDevices.getUserMedia({ 
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true,
                    sampleRate: 16000,
                    channelCount: 1
                }
            });
            
            if (!this.mediaStream.active) {
                throw new Error('Микрофон не активен');
            }
            
            console.log('Микрофон доступен, треков:', this.mediaStream.getTracks().length);
            
            let mimeType = 'audio/webm';
            let options = { audioBitsPerSecond: 128000 };
            
            if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
                mimeType = 'audio/webm;codecs=opus';
                options.mimeType = mimeType;
            } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
                mimeType = 'audio/mp4';
                options.mimeType = mimeType;
            }
            
            console.log('Используем MIME тип:', mimeType);
            
            try {
                this.recorder = new MediaRecorder(this.mediaStream, options);
            } catch (e) {
                console.log('Не удалось создать MediaRecorder с MIME типом, пробуем без него:', e.message);
                this.recorder = new MediaRecorder(this.mediaStream);
            }
            
            this.audioChunks = [];
            
            this.recorder.ondataavailable = (event) => {
                if (event.data && event.data.size > 0) {
                    this.audioChunks.push(event.data);
                    console.log('Получен аудио чанк:', event.data.size, 'байт');
                }
            };
            
            this.recorder.onstop = () => {
                console.log('Запись остановлена, чанков:', this.audioChunks.length);
                
                if (this.audioChunks.length > 0) {
                    const audioBlob = new Blob(this.audioChunks, { 
                        type: this.recorder.mimeType || 'audio/webm'
                    });
                    
                    if (audioBlob.size > 100) {
                        this.currentAudio = audioBlob;
                        console.log('Аудио создано, размер:', audioBlob.size, 'байт');
                        
                        this.elements.voiceDelete.style.display = 'flex';
                        this.elements.voiceSend.disabled = false;
                    } else {
                        console.log('Аудио слишком маленькое, пропускаем');
                        this.showNotification('Запись слишком короткая', 'warning');
                        this.resetUI();
                    }
                } else {
                    console.log('Нет аудио данных');
                    this.showNotification('Не удалось записать аудио', 'error');
                    this.resetUI();
                }
                
                this.stopAudioContext();
                this.stopMediaStream();
            };
            
            this.recorder.onerror = (event) => {
                console.error('Ошибка записи:', event.error);
                this.handleRecordingError(event.error);
            };
            
            this.recorder.start(50);
            this.isRecording = true;
            this.recordingStart = Date.now();
            
            console.log('Запись начата успешно');
            
            this.recordIndicator.classList.add('active');
            this.recordIndicator.querySelector('.recording-hint').textContent = 
                'Отпустите кнопку для отправки, потяните вверх для фиксации';
            
            this.elements.messageInput.style.display = 'none';
            this.elements.sendButton.style.display = 'none';
            
            this.updateTimer();
            this.timer = setInterval(() => this.updateTimer(), 1000);
            
            this.generateRealTimeWaveform();
            this.waveformInterval = setInterval(() => this.generateRealTimeWaveform(), 100);
            
            this.elements.voiceRecorder.classList.add('active');
            
        } catch (error) {
            console.error('Ошибка при запуске записи:', error);
            this.handleRecordingError(error);
            this.resetUI();
        }
    },
    
    handleRecordingError: function(error) {
        console.error('Ошибка при записи:', error);
        this.showNotification('Ошибка при записи звука', 'error');
        this.resetUI();
    },
    
    stopRecording: function() {
        if (this.recorder && this.isRecording) {
            console.log('Останавливаем запись...');
            
            this.isRecording = false;
            this.isLocked = false;
            
            clearInterval(this.timer);
            clearInterval(this.waveformInterval);
            
            try {
                if (this.recorder.state === 'recording') {
                    this.recorder.stop();
                }
            } catch (error) {
                console.error('Ошибка при остановке записи:', error);
            }
            
            this.recordIndicator.classList.remove('active');
            
            const recordingDuration = Date.now() - this.recordingStart;
            if (recordingDuration < 300 && !this.currentAudio) {
                this.showNotification('Запись слишком короткая', 'warning');
                this.resetUI();
                return;
            }
            
            if (this.currentAudio) {
                this.elements.voiceRecorder.classList.add('active');
            } else {
                setTimeout(() => {
                    if (!this.currentAudio) {
                        this.showNotification('Не удалось записать аудио', 'error');
                        this.resetUI();
                    }
                }, 500);
            }
            
            console.log('Запись остановлена, длительность:', recordingDuration, 'мс');
        }
    },
    
    stopAudioContext: function() {
        if (this.audioContext && this.audioContext.state !== 'closed') {
            try {
                this.audioContext.close();
            } catch (error) {
                console.error('Ошибка при закрытии AudioContext:', error);
            }
            this.audioContext = null;
            this.analyser = null;
        }
    },
    
    stopMediaStream: function() {
        if (this.mediaStream) {
            this.mediaStream.getTracks().forEach(track => {
                try {
                    track.stop();
                    track.enabled = false;
                } catch (error) {
                    console.error('Ошибка при остановке трека:', error);
                }
            });
            this.mediaStream = null;
        }
    },
    
    lockRecording: function() {
        if (this.isRecording && !this.isLocked) {
            this.isLocked = true;
            this.recordIndicator.querySelector('.recording-hint').textContent = 
                'Запись зафиксирована. Нажмите на кнопку отправки';
            this.recordIndicator.querySelector('.recording-icon').innerHTML = 
                '<i class="fas fa-lock"></i>';
            this.recordIndicator.querySelector('.recording-icon').style.animation = 'none';
            this.recordIndicator.querySelector('.recording-icon').classList.add('locked');
            
            this.elements.voiceToggle.innerHTML = '<i class="fas fa-lock"></i>';
            this.elements.voiceToggle.title = 'Запись зафиксирована';
            
            console.log('Запись зафиксирована');
        }
    },
    
    updateTimer: function() {
        if (!this.recordingStart) return;
        
        const elapsed = Math.floor((Date.now() - this.recordingStart) / 1000);
        const minutes = Math.floor(elapsed / 60);
        const seconds = elapsed % 60;
        
        const timeString = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        this.elements.recordingTime.textContent = timeString;
        this.elements.recordDuration.textContent = timeString;
        
        if (this.recordIndicator) {
            const indicatorTime = this.recordIndicator.querySelector('#indicator-time');
            if (indicatorTime) {
                indicatorTime.textContent = timeString;
            }
        }
    },
    
    generateRealTimeWaveform: function() {
        if (!this.audioContext) {
            try {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
                this.analyser = this.audioContext.createAnalyser();
                const source = this.audioContext.createMediaStreamSource(this.mediaStream);
                source.connect(this.analyser);
                this.analyser.fftSize = 256;
                this.analyser.smoothingTimeConstant = 0.8;
            } catch (error) {
                console.error('Ошибка при создании AudioContext:', error);
                return;
            }
        }
        
        try {
            const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
            this.analyser.getByteFrequencyData(dataArray);
            
            this.elements.voiceWaveform.innerHTML = '';
            const bars = 40;
            
            for (let i = 0; i < bars; i++) {
                const bar = document.createElement('div');
                bar.className = 'wave-bar';
                bar.style.setProperty('--i', i);
                
                const dataIndex = Math.floor(i * dataArray.length / bars);
                const amplitude = dataArray[dataIndex] || 0;
                const height = 20 + (amplitude / 255) * 40;
                
                bar.style.height = `${height}px`;
                bar.style.background = `linear-gradient(to top, var(--color-primary), var(--color-primary-light))`;
                
                this.elements.voiceWaveform.appendChild(bar);
            }
        } catch (error) {
            console.error('Ошибка при генерации waveform:', error);
        }
    },
    
    cancelRecording: function() {
        console.log('Отмена записи');
        this.stopRecording();
        this.resetUI();
    },
    
    deleteRecording: function() {
        console.log('Удаление записи');
        this.currentAudio = null;
        this.elements.voiceDelete.style.display = 'none';
        this.elements.voiceSend.disabled = true;
        this.elements.voiceRecorder.classList.remove('active');
        this.resetUI();
    },
    
    sendRecording: function() {
        if (!this.currentAudio) {
            console.log('Нет аудио для отправки');
            this.showNotification('Нет записанного аудио', 'warning');
            return;
        }
        
        console.log('Отправка записи');
        const duration = Math.floor((Date.now() - this.recordingStart) / 1000);
        
        if (this.currentAudio.size === 0) {
            this.showNotification('Аудио запись пустая', 'warning');
            return;
        }
        
        this.sendVoiceMessage(this.currentAudio, duration);
        this.resetUI();
    },
    
    sendVoiceMessage: function(audioBlob, duration) {
        // Используем глобальные функции
        const chat = window.telegramData?.chats?.find(c => c.id === window.appState?.currentChatId);
        if (!chat) {
            console.log('Чат не найден');
            this.showNotification('Чат не найден', 'error');
            return;
        }
        
        if (!audioBlob || audioBlob.size < 100) {
            this.showNotification('Аудио запись слишком короткая', 'warning');
            return;
        }
        
        const now = new Date();
        const time = window.formatTime ? window.formatTime(now) : `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
        const messageId = window.appState ? window.appState.messageIdCounter++ : Date.now();
        this.lastVoiceMessageId = messageId;
        
        const audioUrl = URL.createObjectURL(audioBlob);
        
        console.log('Создаем голосовое сообщение:', {
            id: messageId,
            duration: duration,
            url: audioUrl,
            size: audioBlob.size,
            type: audioBlob.type
        });
        
        const voiceMessage = {
            id: messageId,
            type: 'voice',
            duration: duration,
            audioBlob: audioBlob,
            audioUrl: audioUrl,
            time: time,
            incoming: false,
            read: false,
            sent: true
        };
        
        chat.messages.push(voiceMessage);
        
        const lastMessageText = duration >= 60 ? 
            `Голосовое сообщение (${Math.floor(duration/60)}:${(duration%60).toString().padStart(2, '0')})` :
            `Голосовое сообщение (0:${duration.toString().padStart(2, '0')})`;
        
        if (window.updateChatLastMessage) {
            window.updateChatLastMessage(chat, lastMessageText, time);
        }
        
        const messageElement = this.createVoiceMessageElement(voiceMessage, false);
        
        // Используем глобальный elements
        const globalElements = window.elements || {};
        if (globalElements.messagesContainer) {
            globalElements.messagesContainer.appendChild(messageElement);
        }
        
        if (window.scrollToBottom) {
            window.scrollToBottom();
        }
        if (window.renderChatsList) {
            window.renderChatsList();
        }
        
        this.showNotification('Голосовое сообщение отправлено');
        
        setTimeout(() => {
            this.simulateVoiceReply(chat, duration);
            
            setTimeout(() => {
                this.markVoiceMessageAsRead(messageId, chat.id);
            }, 2000);
        }, 2000 + Math.random() * 3000);
        
        this.resetUI();
    },
    
    markVoiceMessageAsRead: function(messageId, chatId) {
        const chat = window.telegramData?.chats?.find(c => c.id === chatId);
        if (!chat) return;
        
        const message = chat.messages.find(m => m.id === messageId);
        if (message && message.type === 'voice') {
            message.read = true;
            
            const messageElement = document.querySelector(`[data-message-id="${messageId}"]`);
            if (messageElement) {
                const statusEl = messageElement.querySelector('.message-status');
                if (statusEl) {
                    statusEl.textContent = '✓✓';
                    statusEl.style.animation = 'checkmark 0.3s ease-out';
                }
            }
            
            console.log('Голосовое сообщение помечено как прочитанное:', messageId);
            
            if (window.renderChatsList) {
                window.renderChatsList();
            }
        }
    },
    
    simulateVoiceReply: function(chat, originalDuration) {
        const now = new Date();
        const time = window.formatTime ? window.formatTime(now) : `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
        const messageId = window.appState ? window.appState.messageIdCounter++ : Date.now();
        
        const replyDuration = Math.max(1, Math.min(originalDuration + Math.floor(Math.random() * 10) - 5, 120));
        
        const dummyAudio = new Blob([new ArrayBuffer(100)], { type: 'audio/webm' });
        const dummyUrl = URL.createObjectURL(dummyAudio);
        
        const voiceReply = {
            id: messageId,
            type: 'voice',
            duration: replyDuration,
            audioBlob: dummyAudio,
            audioUrl: dummyUrl,
            time: time,
            incoming: true,
            read: false
        };
        
        chat.messages.push(voiceReply);
        
        const lastMessageText = replyDuration >= 60 ? 
            `Голосовое сообщение (${Math.floor(replyDuration/60)}:${(replyDuration%60).toString().padStart(2, '0')})` :
            `Голосовое сообщение (0:${replyDuration.toString().padStart(2, '0')})`;
        
        if (window.updateChatLastMessage) {
            window.updateChatLastMessage(chat, lastMessageText, time);
        }
        chat.unread = (chat.unread || 0) + 1;
        
        if (window.appState?.currentChatId === chat.id) {
            const messageElement = this.createVoiceMessageElement(voiceReply, true);
            const globalElements = window.elements || {};
            if (globalElements.messagesContainer) {
                globalElements.messagesContainer.appendChild(messageElement);
            }
            if (window.scrollToBottom) {
                window.scrollToBottom();
            }
            
            if (window.appState.currentChatId === chat.id) {
                setTimeout(() => {
                    voiceReply.read = true;
                }, 1000);
            }
        }
        
        if (window.renderChatsList) {
            window.renderChatsList();
        }
    },
    
    createVoiceMessageElement: function(message, isIncoming) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${isIncoming ? 'incoming' : 'outgoing'} fade-in`;
        messageDiv.dataset.messageId = message.id;
        messageDiv.dataset.messageType = 'voice';
        
        const durationText = message.duration >= 60 ? 
            `${Math.floor(message.duration/60)}:${(message.duration%60).toString().padStart(2, '0')}` :
            `0:${message.duration.toString().padStart(2, '0')}`;
        
        const statusIcon = !isIncoming ? 
            `<div class="message-status">${message.read ? '✓✓' : '✓'}</div>` : '';
        
        // Получаем данные чата
        const chatId = window.appState?.currentChatId;
        const chat = window.telegramData?.chats?.find(c => c.id === chatId);
        const chatAvatar = chat?.avatar || '?';
        
        messageDiv.innerHTML = `
            ${isIncoming ? 
                `<div class="avatar-img" style="width: 32px; height: 32px; font-size: 16px;">
                    ${chatAvatar}
                </div>` 
                : ''}
            
            <div class="message-content">
                <div class="voice-message" data-audio-url="${message.audioUrl}" data-duration="${message.duration}">
                    <button class="voice-play-btn" data-message-id="${message.id}">
                        <i class="fas fa-play"></i>
                    </button>
                    <div class="voice-waveform-small" id="waveform-${message.id}">
                        <div class="voice-progress" id="progress-${message.id}" style="width: 0%"></div>
                    </div>
                    <div class="voice-duration">${durationText}</div>
                </div>
                <div class="message-info">
                    <span class="message-time">${message.time}</span>
                    ${statusIcon}
                </div>
            </div>
            
            ${!isIncoming ? 
                `<div class="avatar-img" style="width: 32px; height: 32px; font-size: 16px;">Я</div>` 
                : ''}
        `;
        
        setTimeout(() => {
            this.generateMessageWaveform(message.id, message.duration);
        }, 100);
        
        setTimeout(() => {
            const voiceMessage = messageDiv.querySelector('.voice-message');
            if (voiceMessage) {
                voiceMessage.addEventListener('click', (e) => {
                    if (e.target.closest('.voice-play-btn') || !e.target.closest('.voice-duration')) {
                        e.stopPropagation();
                        this.togglePlayback(message.id, message.audioUrl, message.duration);
                    }
                });
            }
        }, 150);
        
        return messageDiv;
    },
    
    generateMessageWaveform: function(messageId, duration) {
        const waveform = document.getElementById(`waveform-${messageId}`);
        if (!waveform) return;
        
        const progressBar = waveform.querySelector('.voice-progress');
        waveform.innerHTML = '';
        if (progressBar) {
            waveform.appendChild(progressBar);
        }
        
        const bars = Math.min(40, duration * 2);
        
        for (let i = 0; i < bars; i++) {
            const bar = document.createElement('div');
            bar.className = 'wave-bar';
            bar.style.setProperty('--i', i);
            bar.style.width = '2px';
            bar.style.margin = '0 1px';
            bar.style.borderRadius = '1px';
            
            const position = i / bars;
            const baseHeight = 15 + Math.sin(position * Math.PI * 4) * 10;
            const randomFactor = 0.7 + Math.random() * 0.6;
            const height = baseHeight * randomFactor;
            
            bar.style.height = `${height}px`;
            bar.style.background = `linear-gradient(to top, var(--color-primary), var(--color-primary-light))`;
            bar.style.opacity = '0.7';
            
            waveform.appendChild(bar);
        }
    },
    
    togglePlayback: function(messageId, audioUrl, duration) {
        console.log('togglePlayback вызван для:', messageId);
        
        const playBtn = document.querySelector(`[data-message-id="${messageId}"] .voice-play-btn`);
        const progressBar = document.getElementById(`progress-${messageId}`);
        
        if (!playBtn) {
            console.log('Кнопка воспроизведения не найдена');
            return;
        }
        
        const icon = playBtn.querySelector('i');
        
        if (this.currentPlaybackId === messageId && this.currentAudioElements.has(messageId)) {
            this.stopPlayback();
            return;
        }
        
        this.stopAllPlayback();
        
        icon.classList.remove('fa-play');
        icon.classList.add('fa-pause');
        playBtn.classList.add('playing');
        
        console.log('Создаем аудио элемент для URL:', audioUrl);
        const audio = new Audio(audioUrl);
        this.currentAudioElements.set(messageId, audio);
        this.currentPlaybackId = messageId;
        
        audio.addEventListener('timeupdate', () => {
            if (audio.duration && audio.duration > 0) {
                const progress = (audio.currentTime / audio.duration) * 100;
                if (progressBar) {
                    progressBar.style.width = `${progress}%`;
                }
            }
        });
        
        audio.addEventListener('ended', () => {
            console.log('Воспроизведение завершено');
            this.resetPlayback(messageId);
        });
        
        audio.addEventListener('error', (e) => {
            console.error('Ошибка воспроизведения:', e);
            console.error('Аудио ошибка:', audio.error);
            this.resetPlayback(messageId);
            this.showNotification('Ошибка воспроизведения аудио', 'error');
        });
        
        audio.addEventListener('loadeddata', () => {
            console.log('Аудио данные загружены, продолжительность:', audio.duration);
        });
        
        audio.play().catch(error => {
            console.error('Ошибка запуска воспроизведения:', error);
            this.resetPlayback(messageId);
            this.showNotification('Не удалось воспроизвести аудио', 'error');
        });
    },
    
    stopAllPlayback: function() {
        console.log('Останавливаем все воспроизведения');
        for (const [messageId, audio] of this.currentAudioElements) {
            try {
                audio.pause();
                audio.currentTime = 0;
            } catch (error) {
                console.error('Ошибка при остановке аудио:', error);
            }
            this.resetPlayback(messageId);
        }
        this.currentAudioElements.clear();
        this.currentPlaybackId = null;
    },
    
    stopPlayback: function() {
        console.log('Останавливаем текущее воспроизведение');
        if (this.currentPlaybackId) {
            const audio = this.currentAudioElements.get(this.currentPlaybackId);
            if (audio) {
                try {
                    audio.pause();
                    audio.currentTime = 0;
                } catch (error) {
                    console.error('Ошибка при остановке аудио:', error);
                }
            }
            this.resetPlayback(this.currentPlaybackId);
            this.currentPlaybackId = null;
        }
    },
    
    resetPlayback: function(messageId) {
        console.log('Сброс воспроизведения для сообщения:', messageId);
        const playBtn = document.querySelector(`[data-message-id="${messageId}"] .voice-play-btn`);
        const progressBar = document.getElementById(`progress-${messageId}`);
        
        if (playBtn) {
            const icon = playBtn.querySelector('i');
            icon.classList.remove('fa-pause');
            icon.classList.add('fa-play');
            playBtn.classList.remove('playing');
        }
        
        if (progressBar) {
            progressBar.style.width = '0%';
        }
        
        if (this.currentAudioElements.has(messageId)) {
            const audio = this.currentAudioElements.get(messageId);
            try {
                audio.pause();
                audio.currentTime = 0;
            } catch (error) {
                console.error('Ошибка при сбросе аудио:', error);
            }
            this.currentAudioElements.delete(messageId);
        }
        
        if (this.currentPlaybackId === messageId) {
            this.currentPlaybackId = null;
        }
    },
    
    resetUI: function() {
        this.elements.voiceRecorder.classList.remove('active');
        if (this.recordIndicator) {
            this.recordIndicator.classList.remove('active');
        }
        this.elements.messageInput.style.display = 'block';
        this.elements.sendButton.style.display = 'flex';
        this.elements.voiceDelete.style.display = 'none';
        this.elements.voiceSend.disabled = false;
        
        if (this.elements.voiceLockHint) {
            this.elements.voiceLockHint.innerHTML = '<i class="fas fa-lock"></i><span>Потяните вверх для фиксации записи</span>';
        }
        
        this.elements.voiceToggle.innerHTML = '<i class="fas fa-microphone"></i>';
        this.elements.voiceToggle.title = 'Голосовое сообщение';
        
        clearInterval(this.timer);
        clearInterval(this.waveformInterval);
        
        this.isRecording = false;
        this.isLocked = false;
        this.recordingStart = null;
        this.currentAudio = null;
        this.audioContext = null;
        this.analyser = null;
        this.mediaStream = null;
        this.startY = 0;
        this.isSwiping = false;
        
        console.log('UI сброшен');
    },
    
    showNotification: function(message, type = 'success') {
        // Удаляем старые уведомления
        document.querySelectorAll('.notification').forEach(n => n.remove());
        
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        
        let bgColor = 'var(--color-primary)';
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
};

// Инициализация при загрузке
if (typeof window !== 'undefined') {
    window.VoiceRecorder = VoiceRecorder;
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(() => {
            if (document.getElementById('voice-toggle')) {
                VoiceRecorder.init();
            }
        }, 500);
    });
}