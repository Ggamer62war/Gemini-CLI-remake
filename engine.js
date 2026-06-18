class AskUserBoxEngine {
    constructor() {
        this.chatMessages = document.getElementById('chatMessages');
        this.userInput = document.getElementById('userInput');
        this.sendBtn = document.getElementById('sendBtn');
        this.previewFrame = document.getElementById('previewFrame');
        
        this.sendBtn.addEventListener('click', () => this.handleUserInput());
        this.userInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
                this.handleUserInput();
            }
        });

        this.addSystemMessage('Ready to help! Describe your HTML design and I\'ll generate it live. Example: "Create a blue card with white button"');
    }

    handleUserInput() {
        const input = this.userInput.value.trim();
        
        if (!input) return;

        // Add user message to chat
        this.addUserMessage(input);
        this.userInput.value = '';

        // Generate HTML code from description
        const generatedHTML = this.generateHTMLFromDescription(input);

        // Add assistant response
        this.addAssistantMessage('Generated your design! Check the preview panel →', generatedHTML);

        // Render to preview panel
        this.renderPreview(generatedHTML);
    }

    generateHTMLFromDescription(description) {
        // Parse user intent from description
        const desc = description.toLowerCase();
        
        // Extract colors
        const colorMap = {
            'blue': '#3b82f6',
            'red': '#ef4444',
            'green': '#10b981',
            'purple': '#a855f7',
            'yellow': '#f59e0b',
            'pink': '#ec4899',
            'gray': '#6b7280',
            'dark': '#1f2937',
            'white': '#ffffff',
            'black': '#000000'
        };

        let primaryColor = '#3b82f6';
        let textColor = '#ffffff';
        let bgColor = '#f3f4f6';

        for (const [colorName, colorValue] of Object.entries(colorMap)) {
            if (desc.includes(colorName)) {
                if (desc.includes('text') || desc.includes('button')) {
                    textColor = colorValue;
                } else {
                    primaryColor = colorValue;
                }
                if (desc.includes('background') || desc.includes('bg')) {
                    bgColor = colorValue;
                }
            }
        }

        // Extract button text
        let buttonText = 'Click Me';
        const buttonMatch = description.match(/button[:\s]+["']?([^"'\n]+)["']?/i);
        if (buttonMatch) {
            buttonText = buttonMatch[1].trim();
        }

        // Extract card title
        let title = 'My Design';
        const titleMatch = description.match(/title[:\s]+["']?([^"'\n]+)["']?/i);
        if (titleMatch) {
            title = titleMatch[1].trim();
        }

        // Detect layout preferences
        const hasRounded = desc.includes('round');
        const hasShadow = desc.includes('shadow');
        const hasGradient = desc.includes('gradient');

        // Build dynamic HTML with template literals
        const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Generated Design</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            background-color: ${bgColor};
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            padding: 20px;
        }
        
        .card {
            background: white;
            padding: 40px;
            ${hasRounded ? 'border-radius: 16px;' : 'border-radius: 8px;'}
            ${hasShadow ? 'box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);' : 'box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);'}
            ${hasGradient ? `background: linear-gradient(135deg, ${primaryColor} 0%, ${this.lightenColor(primaryColor)} 100%);` : ''}
            max-width: 500px;
            width: 100%;
            text-align: center;
        }
        
        h1 {
            color: ${hasGradient ? textColor : primaryColor};
            font-size: 32px;
            margin-bottom: 16px;
            font-weight: 700;
        }
        
        p {
            color: #6b7280;
            font-size: 16px;
            line-height: 1.6;
            margin-bottom: 24px;
        }
        
        button {
            background-color: ${primaryColor};
            color: ${textColor};
            border: none;
            padding: 12px 32px;
            font-size: 16px;
            font-weight: 600;
            ${hasRounded ? 'border-radius: 12px;' : 'border-radius: 6px;'}
            cursor: pointer;
            transition: all 0.3s ease;
        }
        
        button:hover {
            opacity: 0.9;
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
        }
        
        button:active {
            transform: translateY(0);
        }
    </style>
</head>
<body>
    <div class="card">
        <h1>${title}</h1>
        <p>Your custom design generated live</p>
        <button onclick="alert('Button clicked!')">${buttonText}</button>
    </div>
</body>
</html>
        `;

        return html;
    }

    lightenColor(color) {
        const hex = color.replace('#', '');
        const r = Math.min(255, parseInt(hex.substr(0, 2), 16) + 40);
        const g = Math.min(255, parseInt(hex.substr(2, 2), 16) + 40);
        const b = Math.min(255, parseInt(hex.substr(4, 2), 16) + 40);
        return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    }

    renderPreview(htmlContent) {
        // Use srcdoc with template literals to prevent syntax breaking
        this.previewFrame.srcdoc = htmlContent;
    }

    addUserMessage(text) {
        const msgDiv = document.createElement('div');
        msgDiv.className = 'message user-message';
        msgDiv.innerHTML = `<strong>You:</strong> ${this.escapeHtml(text)}`;
        this.chatMessages.appendChild(msgDiv);
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }

    addAssistantMessage(text, code = null) {
        const msgDiv = document.createElement('div');
        msgDiv.className = 'message assistant-message';
        
        let content = `<strong>Assistant:</strong> ${this.escapeHtml(text)}`;
        if (code) {
            content += `<div class="code-block"><small>HTML Generated ✓</small></div>`;
        }
        
        msgDiv.innerHTML = content;
        this.chatMessages.appendChild(msgDiv);
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }

    addSystemMessage(text) {
        const msgDiv = document.createElement('div');
        msgDiv.className = 'message system-message';
        msgDiv.innerHTML = `<strong>System:</strong> ${this.escapeHtml(text)}`;
        this.chatMessages.appendChild(msgDiv);
    }

    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new AskUserBoxEngine();
});
