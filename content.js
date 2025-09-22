// Grok Auto-Scroller Debug Extension v2.0
// Enhanced with debug panel, auto-scroll functionality, and complete cleanup

(function() {
  'use strict';
  
  // Version information
  const VERSION = '2.0';
  const SCRIPT_ID = 'grok-auto-scroller-debug';
  
  let processedMessages = new Set();
  let messageElements = new Map();
  let currentUrl = window.location.href;
  let navPanel;
  let debugPanel;
  let autoScrollInterval;
  let isAutoScrolling = false;
  let mutationObserver;
  let urlCheckInterval;
  let popstateHandler;
  
  // Store all event handlers for cleanup
  const eventHandlers = {
    popstate: [],
    click: []
  };

  // Complete cleanup function
  const completeCleanup = () => {
    // Clear intervals
    if (autoScrollInterval) {
      clearInterval(autoScrollInterval);
      autoScrollInterval = null;
    }
    if (urlCheckInterval) {
      clearInterval(urlCheckInterval);
      urlCheckInterval = null;
    }
    
    // Disconnect observer
    if (mutationObserver) {
      mutationObserver.disconnect();
      mutationObserver = null;
    }
    
    // Remove event listeners
    if (popstateHandler) {
      window.removeEventListener('popstate', popstateHandler);
      popstateHandler = null;
    }
    
    // Remove DOM elements
    if (navPanel) {
      navPanel.remove();
      navPanel = null;
    }
    if (debugPanel) {
      debugPanel.remove();
      debugPanel = null;
    }
    
    // Clear data structures
    processedMessages.clear();
    messageElements.clear();
    
    console.log('Grok Auto-Scroller Debug Extension fully cleaned up');
  };
  
  // Auto-scroll functionality
  const startAutoScroll = () => {
    if (isAutoScrolling) return;
    
    isAutoScrolling = true;
    const scrollSpeed = 50; // pixels per scroll
    const scrollDelay = 100; // ms between scrolls
    
    autoScrollInterval = setInterval(() => {
      window.scrollBy(0, scrollSpeed);
      
      // Stop if reached bottom
      if ((window.innerHeight + window.scrollY) >= document.body.offsetHeight) {
        stopAutoScroll();
      }
    }, scrollDelay);
    
    updateDebugPanel();
    console.log('Auto-scroll started');
  };
  
  const stopAutoScroll = () => {
    if (!isAutoScrolling) return;
    
    isAutoScrolling = false;
    if (autoScrollInterval) {
      clearInterval(autoScrollInterval);
      autoScrollInterval = null;
    }
    
    updateDebugPanel();
    console.log('Auto-scroll stopped');
  };
  
  // Create debug panel
  const createDebugPanel = () => {
    const panel = document.createElement('div');
    panel.id = 'grok-debug-panel';
    panel.style.cssText = `
      position: fixed;
      top: 20px;
      left: 20px;
      background: #2d3748;
      color: #e2e8f0;
      border: 1px solid #4a5568;
      border-radius: 8px;
      padding: 15px;
      font-family: monospace;
      font-size: 12px;
      z-index: 10000;
      min-width: 250px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    `;
    
    updateDebugPanelContent(panel);
    document.body.appendChild(panel);
    return panel;
  };
  
  const updateDebugPanelContent = (panel) => {
    const messagesCount = processedMessages.size;
    const scrollPosition = window.scrollY;
    const maxScroll = document.body.offsetHeight - window.innerHeight;
    
    panel.innerHTML = `
      <div style="margin-bottom: 10px; font-weight: bold; color: #63b3ed;">
        🚀 Grok Auto-Scroller Debug v${VERSION}
      </div>
      <div style="margin-bottom: 8px;">Messages: ${messagesCount}</div>
      <div style="margin-bottom: 8px;">Scroll: ${scrollPosition}/${maxScroll}</div>
      <div style="margin-bottom: 12px;">Status: ${isAutoScrolling ? '🟢 Scrolling' : '⚪ Stopped'}</div>
      
      <button id="toggle-auto-scroll" style="
        background: ${isAutoScrolling ? '#e53e3e' : '#38a169'};
        color: white;
        border: none;
        padding: 6px 12px;
        border-radius: 4px;
        cursor: pointer;
        margin-right: 8px;
        font-size: 11px;
      ">${isAutoScrolling ? 'Stop' : 'Start'} Auto-Scroll</button>
      
      <button id="cleanup-extension" style="
        background: #d69e2e;
        color: white;
        border: none;
        padding: 6px 12px;
        border-radius: 4px;
        cursor: pointer;
        font-size: 11px;
      ">Remove Extension</button>
    `;
    
    // Add event listeners for buttons
    const toggleBtn = panel.querySelector('#toggle-auto-scroll');
    const cleanupBtn = panel.querySelector('#cleanup-extension');
    
    toggleBtn.addEventListener('click', () => {
      if (isAutoScrolling) {
        stopAutoScroll();
      } else {
        startAutoScroll();
      }
    });
    
    cleanupBtn.addEventListener('click', () => {
      if (confirm('Are you sure you want to completely remove the Grok Auto-Scroller extension?')) {
        completeCleanup();
      }
    });
  };
  
  const updateDebugPanel = () => {
    if (debugPanel) {
      updateDebugPanelContent(debugPanel);
    }
  };

  // Function to reset navigation panel
  const resetNavigation = () => {
    if (navPanel) {
      navPanel.remove();
    }
    
    processedMessages = new Set();
    messageElements = new Map();
    
    navPanel = createNavPanel();
    document.querySelectorAll('.message-bubble').forEach(processMessage);
    updateDebugPanel();
  };

  // Create navigation panel
  const createNavPanel = () => {
    const panel = document.createElement('div');
    panel.id = 'message-nav-panel';
    panel.style.cssText = `
      position: fixed;
      top: 70px;
      right: 50px;
      max-height: 80vh;
      overflow-y: auto;
      z-index: 9999;
      background-color: hsl(0, 0.00%, 97.30%);
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
      padding: 10px;
      display: flex;
      flex-direction: column;
      gap: 5px;
      width: 350px;
      display: none;
      scrollbar-width: thin;
      scrollbar-color: rgba(0, 0, 0, 0.3) transparent;
    `;
    
    // Add scrollbar styles
    const style = document.createElement('style');
    style.textContent = `
      #message-nav-panel::-webkit-scrollbar {
        width: 8px;
      }
      #message-nav-panel::-webkit-scrollbar-track {
        background: transparent;
      }
      #message-nav-panel::-webkit-scrollbar-thumb {
        background-color: rgba(0, 0, 0, 0.3);
        border-radius: 10px;
      }
    `;
    panel.appendChild(style);
    
    document.body.appendChild(panel);
    return panel;
  };

  // Check for URL changes
  const checkUrlChange = () => {
    const newUrl = window.location.href;
    if (newUrl !== currentUrl) {
      currentUrl = newUrl;
      resetNavigation();
    }
  };

  // Create navigation button for message
  const createNavButton = (text, element) => {
    const previewText = text.substring(0, 80) + (text.length > 80 ? '...' : '');
    const button = document.createElement('button');
    button.textContent = previewText;
    
    const computedStyle = window.getComputedStyle(element);
    const backgroundColor = computedStyle.backgroundColor || '#f9f9f9';
    
    button.style.cssText = `
      text-align: left;
      padding: 5px 8px;
      border: 1px solid #ddd;
      border-radius: 4px;
      background-color: ${backgroundColor};
      cursor: pointer;
      font-size: 12px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      height: 32px;
      min-height: 32px;
      flex-shrink: 0;
    `;
    
    const clickHandler = () => {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    
    button.addEventListener('click', clickHandler);
    eventHandlers.click.push({ element: button, handler: clickHandler });
    
    return button;
  };

  // Update panel visibility
  const updatePanelVisibility = () => {
    if (processedMessages.size > 0) {
      navPanel.style.display = 'flex';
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
  };

  // Process message
  function processMessage(message) {
    const messageId = message.id || message.dataset.messageId || 
                     Date.now() + Math.random().toString(36).substring(2, 9);
    
    let text = '';
    message.childNodes.forEach(node => {
      if (node.nodeType === Node.TEXT_NODE) {
        text += node.textContent;
      } else if (node.nodeType === Node.ELEMENT_NODE && 
                 node.tagName.toLowerCase() !== 'div') {
        text += node.textContent;
      }
    });
    
    text = text.trim();
    const uniqueKey = `${messageId}:${text.substring(0, 100)}`;
    
    if (!processedMessages.has(uniqueKey)) {
      processedMessages.add(uniqueKey);
      messageElements.set(uniqueKey, message);
      
      const navButton = createNavButton(text, message);
      navPanel.appendChild(navButton);
      
      updatePanelVisibility();
      updateDebugPanel();
      
      console.log('Processed message:', text.substring(0, 80));
    }
  }

  // Scan all messages
  const scanAllMessages = () => {
    // Clear navigation panel (keep styles)
    const styleElement = navPanel.querySelector('style');
    navPanel.innerHTML = '';
    if (styleElement) {
      navPanel.appendChild(styleElement);
    }
    
    processedMessages = new Set();
    messageElements = new Map();
    
    const messages = document.querySelectorAll('.message-bubble');
    const sortedMessages = Array.from(messages).sort((a, b) => {
      const posA = a.getBoundingClientRect().top;
      const posB = b.getBoundingClientRect().top;
      return posA - posB;
    });
    
    sortedMessages.forEach(processMessage);
    updatePanelVisibility();
    updateDebugPanel();
  };

  // Initialize extension
  const init = () => {
    console.log(`Grok Auto-Scroller Debug Extension v${VERSION} initializing...`);
    
    // Create panels
    navPanel = createNavPanel();
    debugPanel = createDebugPanel();
    
    // Setup navigation
    scanAllMessages();
    
    // Setup URL change detection
    popstateHandler = resetNavigation;
    window.addEventListener('popstate', popstateHandler);
    urlCheckInterval = setInterval(checkUrlChange, 1000);
    
    // Setup mutation observer
    mutationObserver = new MutationObserver((mutations) => {
      let shouldRescan = false;
      
      mutations.forEach((mutation) => {
        if (mutation.type === 'childList') {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              if (node.classList && (
                  node.classList.contains('message-container') ||
                  node.querySelector('.message-bubble')
                )) {
                shouldRescan = true;
              }
            }
          });
        }
      });
      
      if (shouldRescan) {
        scanAllMessages();
      }
    });
    
    const container = document.body;
    mutationObserver.observe(container, { childList: true, subtree: true });
    
    console.log(`Grok Auto-Scroller Debug Extension v${VERSION} initialized successfully`);
  };

  // Start the extension
  init();
  
  // Make cleanup function globally available for debugging
  window.grokAutoScrollerCleanup = completeCleanup;
  
})();
