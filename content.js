(function() {
  let processedMessages = new Set();
  let messageElements = new Map(); // Хранит пары текст:элемент
  let currentUrl = window.location.href;
  let navPanel;
  let toggleButton;
  let isNavPanelVisible = localStorage.getItem('grok-nav-panel-visible') !== 'false';

  // Проверяет, есть ли сообщения в панели
  function updatePanelVisibility() {
    if (processedMessages.size > 0 && isNavPanelVisible) {
      navPanel.style.display = 'flex';
      
      // Проверяем, нужен ли скролл
      setTimeout(() => {
        if (navPanel.scrollHeight > navPanel.clientHeight) {
          navPanel.style.overflowY = 'scroll';
        } else {
          navPanel.style.overflowY = 'auto';
        }
      }, 100);
    } else {
      navPanel.style.display = 'none';
    }
  }

  // Функция для переключения панели
  function toggleNavPanel() {
    isNavPanelVisible = !isNavPanelVisible;
    localStorage.setItem('grok-nav-panel-visible', isNavPanelVisible);
    updatePanelVisibility();
    
    // Обновляем иконку кнопки
    toggleButton.innerHTML = isNavPanelVisible ? '📋' : '📋';
    toggleButton.style.opacity = isNavPanelVisible ? '1' : '0.6';
  }
  
  // Функция для очистки панели навигации
  const resetNavigation = () => {
    // Удаляем старую панель если она существует
    if (navPanel) {
      navPanel.remove();
    }
    
    // Удаляем старую кнопку если она существует
    if (toggleButton) {
      toggleButton.remove();
    }
    
    // Сбрасываем данные
    processedMessages = new Set();
    messageElements = new Map();
    
    // Создаем новую панель и кнопку
    toggleButton = createToggleButton();
    navPanel = createNavPanel();
    
    // Обрабатываем уже существующие сообщения
    document.querySelectorAll('.message-bubble').forEach(processMessage);
  };
  
  // Создаем кнопку переключения панели
  const createToggleButton = () => {
    const button = document.createElement('button');
    button.id = 'nav-panel-toggle';
    button.innerHTML = '📋';
    button.title = 'Navigation Panel ein/ausblenden';
    button.style.cssText = `
      position: fixed;
      top: 70px;
      right: 20px;
      z-index: 10001;
      background-color: light-dark(hsl(0, 0%, 97%), hsl(0, 0%, 13%));
      border: 1px solid light-dark(hsl(0, 0%, 85%), hsl(0, 0%, 25%));
      border-radius: 50%;
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      font-size: 18px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
      transition: all 0.2s ease;
    `;
    
    button.addEventListener('click', toggleNavPanel);
    button.addEventListener('mouseenter', () => {
      button.style.transform = 'scale(1.05)';
    });
    button.addEventListener('mouseleave', () => {
      button.style.transform = 'scale(1)';
    });
    
    document.body.appendChild(button);
    return button;
  };

  // Создаем навигационную панель
  const createNavPanel = () => {
    const panel = document.createElement('div');
    panel.id = 'message-nav-panel';
    panel.style.cssText = `
      position: fixed;
      top: 120px;
      right: 20px;
      max-height: calc(80vh - 60px);
      overflow-y: auto;
      z-index: 10000;
      background-color: light-dark(hsl(0, 0%, 97%), hsl(0, 0%, 13%));
      border: 1px solid light-dark(hsl(0, 0%, 85%), hsl(0, 0%, 25%));
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
      padding: 10px;
      display: flex;
      flex-direction: column;
      gap: 5px;
      width: min(350px, calc(100vw - 60px));
      max-width: 350px;
      display: ${isNavPanelVisible ? 'none' : 'none'}; /* Изначально скрываем панель */
      transition: opacity 0.3s ease, transform 0.3s ease;
      
      /* Стили для скроллбара */
      scrollbar-width: thin;
      scrollbar-color: light-dark(rgba(0, 0, 0, 0.3), rgba(255, 255, 255, 0.3)) transparent;
    `;
    
    // Стили для скроллбара в WebKit браузерах (Chrome, Safari)
    panel.innerHTML = `
      <style>
        #message-nav-panel::-webkit-scrollbar {
          width: 8px;
        }
        #message-nav-panel::-webkit-scrollbar-track {
          background: transparent;
        }
        #message-nav-panel::-webkit-scrollbar-thumb {
          background-color: light-dark(rgba(0, 0, 0, 0.3), rgba(255, 255, 255, 0.3));
          border-radius: 10px;
        }
      </style>
    `;
    
    document.body.appendChild(panel);
    return panel;
  };
  
  // Проверка изменения URL
  const checkUrlChange = () => {
    const newUrl = window.location.href;
    if (newUrl !== currentUrl) {
      currentUrl = newUrl;
      resetNavigation();
    }
  };
  
  // Слушаем изменения истории (навигация в SPA)
  window.addEventListener('popstate', resetNavigation);
  
  // Периодически проверяем изменение URL (для случаев, когда popstate не срабатывает)
  setInterval(checkUrlChange, 1000);
  
  // Инициализируем кнопку и панель
  toggleButton = createToggleButton();
  navPanel = createNavPanel();
  
  // Создает кнопку навигации для сообщения
  const createNavButton = (text, element) => {
    const previewText = text.substring(0, 80) + (text.length > 80 ? '...' : '');
    const button = document.createElement('button');
    button.textContent = previewText;
    
    // Получаем цвет фона сообщения
    const computedStyle = window.getComputedStyle(element);
    const backgroundColor = computedStyle.backgroundColor || '#f9f9f9';
    
    button.style.cssText = `
      text-align: left;
      padding: 5px 8px;
      border: 1px solid light-dark(#ddd, #444);
      border-radius: 4px;
      background-color: ${backgroundColor};
      color: light-dark(#333, #fff);
      cursor: pointer;
      font-size: 12px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      height: 32px;
      min-height: 32px;
      flex-shrink: 0;
    `;
    button.addEventListener('click', () => {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return button;
  };


  // Функция для обработки сообщения
  function processMessage(message) {
    // Получаем уникальный идентификатор сообщения (может быть любым атрибутом)
    const messageId = message.id || message.dataset.messageId || Date.now() + Math.random().toString(36).substring(2, 9);
    
    // Ищем текст в span элементах с классом whitespace-pre-wrap или берем весь текст сообщения
    let text = '';
    const textSpan = message.querySelector('.whitespace-pre-wrap');
    if (textSpan) {
      text = textSpan.textContent;
    } else {
      // Fallback: берем текст из всего сообщения, исключая кнопки
      const clonedMessage = message.cloneNode(true);
      const buttonsToRemove = clonedMessage.querySelectorAll('button, .action-buttons');
      buttonsToRemove.forEach(btn => btn.remove());
      text = clonedMessage.textContent;
    }
    
    text = text.trim();
    
    // Создаем уникальный ключ, комбинируя текст и id сообщения
    const uniqueKey = `${messageId}:${text.substring(0, 100)}`;
    
    if (!processedMessages.has(uniqueKey)) {
      processedMessages.add(uniqueKey);
      messageElements.set(uniqueKey, message);
      
      // Создаем кнопку навигации
      const navButton = createNavButton(text, message);
      navPanel.appendChild(navButton);
      
      updatePanelVisibility(); // Показываем панель если она была скрыта
      
      console.log(text.substring(0, 80));
    }
  }

  // Функция для сканирования всех сообщений
  const scanAllMessages = () => {
    // Полностью очищаем навигационную панель
    const styleElement = navPanel.querySelector('style');
    navPanel.innerHTML = '';
    
    // Возвращаем стили скроллбара
    if (styleElement) {
      navPanel.appendChild(styleElement);
    }
    
    // Сбрасываем данные
    processedMessages = new Set();
    messageElements = new Map();
    
    // Сканируем заново все сообщения
    const messages = document.querySelectorAll('.message-bubble');
    
    // Отсортируем сообщения по их позиции в документе
    const sortedMessages = Array.from(messages).sort((a, b) => {
      const posA = a.getBoundingClientRect().top;
      const posB = b.getBoundingClientRect().top;
      return posA - posB;
    });
    
    // Обрабатываем сообщения в порядке их появления на странице
    sortedMessages.forEach(processMessage);
    
    // Обновляем отображение панели
    updatePanelVisibility();
  };

  // Обрабатываем уже существующие сообщения - начальное сканирование
  scanAllMessages();
  
  // Наблюдатель за изменениями в DOM
  const observer = new MutationObserver((mutations) => {
    let shouldRescan = false;
    
    mutations.forEach((mutation) => {
      if (mutation.type === 'childList') {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            // Если добавлен контейнер сообщения или сообщение
            if (node.classList && (
                node.classList.contains('message-container') || 
                node.classList.contains('group') ||
                node.querySelector('.message-bubble') ||
                node.querySelector('.whitespace-pre-wrap')
              )) {
              shouldRescan = true;
            }
          }
        });
      }
    });
    
    // Если обнаружены новые сообщения, пересканируем все
    if (shouldRescan) {
      scanAllMessages();
    }
  });

  // Настраиваем наблюдение за всем документом или конкретным контейнером
  const container = document.body; // Можно заменить на document.querySelector('.chat-area')
  observer.observe(container, { childList: true, subtree: true });
})();