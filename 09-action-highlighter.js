// ============================================================================
// OPENX NO-AUTH SPLIT RUNTIME
// No-auth runtime.
// Chunks preserve original execution order and shared lexical scope.
// ============================================================================

// ===== GLOBAL ACTION BUTTON HIGHLIGHTER =====
document.addEventListener("DOMContentLoaded", () => {
    // Aapke saare tools aur action buttons ki list
    const allBoardButtons = [
        'btnOpenProfile', 'btnMainMenu', 'btnAppExit', 
        'btnSelect', 'btnStylusGroup', 'btnShapesGroup', 'btnEraserMenu', 
        'btnGeometryTools', 'btnOpenSimulations', 
        'btnUndo', 'btnRedo', 'btnMainExport', 'btnMore', 
        'btnPrevPage', 'btnNextPage', 'btnAddPage'
    ];

    allBoardButtons.forEach(id => {
        const btn = document.getElementById(id);
        if (btn) {
            // Click (pointerdown) hone par ye logic chalega
            btn.addEventListener('pointerdown', () => {
                
                // 1. Pehle list mein maujood saare buttons se 'active' background hatao
                allBoardButtons.forEach(btnId => {
                    const b = document.getElementById(btnId);
                    if (b) b.classList.remove('active');
                });
                
                // 2. Ab sirf usi button par 'active' lagao jispar aapne click kiya hai
                btn.classList.add('active');
            });
        }
    });
});
