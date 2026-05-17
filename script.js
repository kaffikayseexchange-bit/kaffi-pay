// Navigation between screens
function showScreen(screenId) {
    // Hide all screens
    const screens = document.querySelectorAll('.screen');
    screens.forEach(screen => {
        screen.classList.remove('active');
    });

    // Show selected screen
    const selectedScreen = document.getElementById(screenId);
    if (selectedScreen) {
        selectedScreen.classList.add('active');
        // Scroll to top
        document.querySelector('.app-content').scrollTop = 0;
    }
}

// Copy functions
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showNotification('Copié !');
    }).catch(err => {
        console.error('Erreur de copie:', err);
    });
}

function copyPromoCode() {
    copyToClipboard('kaffi10');
}

function copyOrderRef() {
    const orderRef = document.getElementById('orderRef').textContent;
    copyToClipboard(orderRef);
}

// Show notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(52, 168, 115, 0.9);
        color: white;
        padding: 10px 20px;
        border-radius: 8px;
        font-size: 13px;
        z-index: 1000;
        animation: slideDown 0.3s ease-in;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideUp 0.3s ease-out';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 2000);
}

// Add slide animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideDown {
        from {
            opacity: 0;
            transform: translateX(-50%) translateY(-20px);
        }
        to {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
        }
    }
    @keyframes slideUp {
        from {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
        }
        to {
            opacity: 0;
            transform: translateX(-50%) translateY(-20px);
        }
    }
`;
document.head.appendChild(style);

// Generate Order Reference
function generateOrderRef(type) {
    const timestamp = Date.now().toString().slice(-6);
    const prefix = type === 'deposit' ? 'KP-DEP' : 'KP-RET';
    return `${prefix}-${timestamp}`;
}

// Submit Deposit
function submitDeposit() {
    const amount = document.getElementById('depositAmount2')?.value || document.getElementById('depositAmount')?.value;
    const account1xbet = document.getElementById('deposit1xbetId2')?.value || document.getElementById('deposit1xbetId')?.value;
    const txHash = document.getElementById('depositTxHash2')?.value || document.getElementById('depositTxHash')?.value;

    if (!amount || !account1xbet || !txHash) {
        showNotification('⚠️ Veuillez remplir tous les champs');
        return;
    }

    if (parseFloat(amount) < 50) {
        showNotification('❌ Montant minimum: 50 DJF');
        return;
    }

    // Set order details
    setOrderDetails('Dépôt 1xBet', amount, '77043065', txHash);

    // Show processing screen
    showScreen('processingScreen');
    showNotification('✅ Ordre soumis avec succès !');
}

// Submit Withdrawal
function submitWithdrawal() {
    const code = document.getElementById('withdrawalCode').value;
    const waafiNumber = document.getElementById('withdrawalWaafiNumber').value;
    const amount = document.getElementById('withdrawalAmount').value;

    if (!code || !waafiNumber || !amount) {
        showNotification('⚠️ Veuillez remplir tous les champs');
        return;
    }

    if (parseFloat(amount) < 250) {
        showNotification('❌ Montant minimum: 250 DJF');
        return;
    }

    // Validate Waafi number format (should be 8 digits starting with 77)
    if (!/^77\d{6}$/.test(waafiNumber)) {
        showNotification('❌ Format Waafi invalide');
        return;
    }

    // Set order details
    setOrderDetails('Retrait 1xBet', amount, waafiNumber, code);

    // Show processing screen
    showScreen('processingScreen');
    showNotification('✅ Ordre soumis avec succès !');
}

// Set order details
function setOrderDetails(type, amount, waafi, code) {
    const orderRef = generateOrderRef(type.includes('Retrait') ? 'withdrawal' : 'deposit');
    const now = new Date();
    const formattedDate = now.toLocaleDateString('fr-FR') + ' ' + now.toLocaleTimeString('fr-FR');

    document.getElementById('orderRef').textContent = orderRef;
    document.getElementById('detailType').textContent = type;
    document.getElementById('detailAmount').textContent = `${amount} DJF`;
    document.getElementById('detailWaafi').textContent = waafi;
    document.getElementById('detailCode').textContent = code.substring(0, 8) + '...';
    document.getElementById('detailDate').textContent = formattedDate;
}

// Close app
function closeApp() {
    if (confirm('Êtes-vous sûr de vouloir fermer l\'application ?')) {
        // This would close the app or redirect to home
        showNotification('Fermeture...');
    }
}

// Initialize app on load
document.addEventListener('DOMContentLoaded', function() {
    // Show home screen by default
    showScreen('homeScreen');

    // Add keyboard support for Enter key in forms
    document.querySelectorAll('input').forEach(input => {
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const form = this.closest('.screen');
                if (form.id === 'depositScreen' || form === document.getElementById('homeScreen')) {
                    submitDeposit();
                } else if (form.id === 'withdrawalScreen') {
                    submitWithdrawal();
                }
            }
        });
    });

    // Add input formatting for amounts
    document.querySelectorAll('input[type="number"]').forEach(input => {
        input.addEventListener('input', function() {
            if (this.value && isNaN(this.value)) {
                this.value = '';
            }
        });
    });

    // Add input formatting for Waafi numbers
    const waafiInputs = document.querySelectorAll('input[type="tel"]');
    waafiInputs.forEach(input => {
        input.addEventListener('input', function() {
            // Only allow digits
            this.value = this.value.replace(/[^\d]/g, '');
            // Limit to 8 digits
            if (this.value.length > 8) {
                this.value = this.value.slice(0, 8);
            }
        });
    });
});

// Prevent accidental back navigation on mobile
window.addEventListener('popstate', function(e) {
    e.preventDefault();
    showScreen('homeScreen');
});
