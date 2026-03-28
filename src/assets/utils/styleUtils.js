// Style utility functions and constants for the application

// Donut chart styles
export const donutChartStyles = `
  .category-budget-chart {
    background: white;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    padding: 1.5rem;
    margin-bottom: 1.5rem;
  }

  .chart-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 1.5rem;
  }

  .chart-title {
    font-size: 1.25rem;
    font-weight: 600;
    margin: 0 0 0.25rem 0;
    color: #2D3748;
  }

  .chart-subtitle {
    font-size: 0.875rem;
    color: #718096;
    margin: 0;
  }

  .chart-totals {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    text-align: right;
  }

  .chart-totals .amount {
    font-weight: 600;
    margin-left: 0.5rem;
  }

  .budget-total .amount {
    color: #3182CE;
  }

  .spent-total .amount {
    color: #E53E3E;
  }

  .remaining-total .amount {
    color: #38A169;
  }

  .chart-content {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1.5rem;
  }

  @media (max-width: 768px) {
    .chart-content {
      grid-template-columns: 1fr;
    }
  }

  .donut-chart-container {
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .donut-chart {
    width: 100%;
    max-width: 240px;
    height: auto;
  }

  .donut-segment:hover {
    opacity: 0.8;
    cursor: pointer;
  }

  .donut-center-text-primary {
    font-size: 14px;
    font-weight: bold;
    fill: #2D3748;
  }

  .donut-center-text-secondary {
    font-size: 8px;
    fill: #718096;
  }

  .category-list {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    max-height: 300px;
    overflow-y: auto;
    padding-right: 0.5rem;
  }

  .category-item {
    display: flex;
    align-items: center;
    padding: 0.75rem;
    border-radius: 8px;
    background-color: #F7FAFC;
    transition: all 0.2s ease;
  }

  .category-item:hover {
    background-color: #EDF2F7;
    transform: translateX(4px);
  }

  .category-color {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    margin-right: 0.75rem;
  }

  .category-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background-color: rgba(0, 0, 0, 0.04);
    margin-right: 0.75rem;
    color: #4A5568;
  }

  .category-details {
    flex: 1;
  }

  .category-name {
    font-weight: 500;
    color: #2D3748;
    margin-bottom: 0.25rem;
  }

  .category-amounts {
    display: flex;
    align-items: center;
    font-size: 0.875rem;
    color: #718096;
    margin-bottom: 0.5rem;
  }

  .category-amounts .separator {
    margin: 0 0.25rem;
    color: #CBD5E0;
  }

  .progress-container {
    height: 6px;
    background-color: #EDF2F7;
    border-radius: 3px;
    overflow: hidden;
  }

  .progress-bar {
    height: 100%;
    border-radius: 3px;
  }

  .no-data {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 200px;
    color: #718096;
    font-style: italic;
    text-align: center;
    grid-column: 1 / -1;
  }
`;

// Budget planner styles
export const budgetPlannerStyles = `
  .budgets-page {
    width: 100%;
    padding: 1rem;
  }

  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.5rem;
  }

  .page-header h2 {
    margin: 0;
    color: #2D3748;
    font-weight: 600;
  }

  .header-actions {
    display: flex;
    gap: 1rem;
    align-items: center;
  }

  .budget-layout {
    display: grid;
    grid-template-columns: 1fr 2fr;
    gap: 1.5rem;
    height: calc(100vh - 180px);
  }

  @media (max-width: 768px) {
    .budget-layout {
      grid-template-columns: 1fr;
      height: auto;
    }
  }

  /* Categories Panel */
  .categories-panel {
    background: white;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    padding: 1rem;
    height: 100%;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .categories-panel h3 {
    margin-top: 0;
    margin-bottom: 1rem;
    padding-bottom: 0.5rem;
    border-bottom: 1px solid #E2E8F0;
    color: #2D3748;
    font-weight: 600;
    font-size: 1.1rem;
  }

  .categories-list {
    overflow-y: auto;
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding-right: 0.5rem;
  }

  .category-selector {
    display: flex;
    align-items: center;
    padding: 0.75rem;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s ease;
    background-color: #F7FAFC;
    border-left: 3px solid transparent;
  }

  .category-selector:hover {
    background-color: #EDF2F7;
    transform: translateX(4px);
  }

  .category-selector.has-budget {
    border-left-color: #4299E1;
  }

  .category-selector.selected {
    background-color: #EBF8FF;
    transform: translateX(4px);
    border-left-color: #3182CE;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  }

  .category-selector .category-icon {
    width: 36px;
    height: 36px;
    font-size: 1rem;
    border-radius: 8px;
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 0.75rem;
  }

  .category-selector .category-name {
    flex: 1;
    font-weight: 500;
    color: #2D3748;
  }

  .budget-indicator {
    margin-left: 0.5rem;
    font-size: 0.875rem;
  }

  /* Budget Details Panel */
  .budget-details-panel {
    background: white;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    padding: 1.5rem;
    min-height: 100%;
    display: flex;
    flex-direction: column;
  }

  .selected-category-details {
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  .category-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.5rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid #E2E8F0;
  }

  .category-identity {
    display: flex;
    align-items: center;
  }

  .category-identity h3 {
    margin: 0;
    font-size: 1.25rem;
    font-weight: 600;
    color: #2D3748;
  }

  .category-identity .category-icon {
    width: 42px;
    height: 42px;
    font-size: 1.25rem;
    border-radius: 10px;
    color: white;
    margin-right: 1rem;
  }

  .budget-actions {
    display: flex;
    gap: 0.75rem;
  }

  .btn-edit, .btn-delete {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 0.875rem;
    padding: 0.5rem 1rem;
    border-radius: 0.375rem;
    display: flex;
    align-items: center;
    gap: 0.25rem;
    transition: all 0.2s;
  }

  .btn-edit {
    background-color: #EBF8FF;
    color: #3182CE;
  }

  .btn-edit:hover {
    background-color: #BEE3F8;
  }

  .btn-delete {
    background-color: #FFF5F5;
    color: #E53E3E;
  }

  .btn-delete:hover {
    background-color: #FED7D7;
  }

  .budget-details {
    flex: 1;
  }

  .budget-card {
    background-color: #F7FAFC;
    border-radius: 12px;
    padding: 1.5rem;
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  .budget-progress {
    display: flex;
    gap: 2rem;
    align-items: center;
    margin-bottom: 1.5rem;
  }

  .budget-progress-visual {
    flex: 1;
    display: flex;
    justify-content: center;
  }

  .circular-progress-container {
    width: 160px;
    height: 160px;
  }

  .circular-progress-svg {
    width: 100%;
    height: 100%;
    transform: rotate(-90deg);
  }

  .circular-progress-background {
    stroke-dasharray: 283;
  }

  .circular-progress-value {
    transition: stroke-dasharray 0.5s ease;
  }

  .circular-progress-value.good {
    stroke: #38A169;
  }

  .circular-progress-value.warning {
    stroke: #F6AD55;
  }

  .circular-progress-value.exceeded {
    stroke: #E53E3E;
  }

  .circular-progress-text {
    font-size: 20px;
    font-weight: 700;
    fill: #2D3748;
    transform: rotate(90deg);
  }

  .budget-amounts-detail {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .budget-amount-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .amount-label {
    color: #718096;
    font-weight: 500;
  }

  .amount-value {
    font-weight: 600;
  }

  .budget-value {
    color: #3182CE;
  }

  .spent-value {
    color: #E53E3E;
  }

  .remaining-value {
    color: #38A169;
  }

  .remaining-value.negative {
    color: #E53E3E;
  }

  .budget-notes {
    margin-top: 1.5rem;
    padding-top: 1rem;
    border-top: 1px solid #E2E8F0;
  }

  .budget-notes h4 {
    margin-top: 0;
    color: #4A5568;
    font-weight: 600;
    font-size: 0.95rem;
  }

  .budget-notes p {
    margin: 0.5rem 0 0;
    color: #718096;
    font-size: 0.95rem;
  }

  .budget-status-message {
    margin-top: auto;
    padding-top: 1rem;
    text-align: center;
  }

  .budget-status-message p {
    margin: 0;
    font-weight: 500;
  }

  .budget-status-message.good p {
    color: #38A169;
  }

  .budget-status-message.warning p {
    color: #DD6B20;
  }

  .budget-status-message.exceeded p {
    color: #E53E3E;
  }

  .no-budget-message {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1.5rem;
    height: 100%;
    text-align: center;
  }

  .no-budget-message p {
    color: #4A5568;
    font-size: 1.1rem;
    margin: 0;
  }

  .no-selection-message {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    text-align: center;
    color: #718096;
  }

  .empty-state-icon {
    font-size: 3rem;
    margin-bottom: 1rem;
    opacity: 0.5;
  }

  .no-selection-message h3 {
    margin: 0 0 0.5rem;
    color: #4A5568;
  }

  .no-selection-message p {
    margin: 0;
    max-width: 300px;
  }

  /* Modal styling */
  .category-selection-container {
    position: relative;
  }

  .selected-category-preview {
    position: absolute;
    right: 0.5rem;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    align-items: center;
  }

  .selected-category-preview .category-icon {
    width: 28px;
    height: 28px;
    font-size: 0.875rem;
  }
`;

// Transaction list styles
export const transactionListStyles = `
  /* Transaction List Styles */
  .transactions-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 1rem;
  }

  .transactions-table th {
    text-align: left;
    padding: 0.75rem 1rem;
    color: #4A5568;
    font-weight: 600;
    border-bottom: 2px solid #E2E8F0;
  }

  .transactions-table td {
    padding: 0.75rem 1rem;
    border-bottom: 1px solid #E2E8F0;
    vertical-align: top;
  }

  .transactions-table tr:last-child td {
    border-bottom: none;
  }

  .transactions-table tr.income {
    background-color: rgba(56, 161, 105, 0.05);
  }

  .transactions-table tr.expense {
    background-color: rgba(229, 62, 62, 0.05);
  }

  .transactions-table tr:hover {
    background-color: #F7FAFC;
  }

  .date-cell {
    white-space: nowrap;
    width: 120px;
  }

  .description-cell {
    width: 35%;
  }

  .transaction-description {
    display: flex;
    align-items: center;
    margin-bottom: 0.25rem;
  }

  .transaction-description .category-icon {
    margin-right: 0.5rem;
    width: 24px;
    height: 24px;
    background: none;
    font-size: 1rem;
  }

  .transaction-notes {
    font-size: 0.875rem;
    color: #718096;
    margin-left: 1.75rem;
  }

  .category-cell {
    width: 15%;
    color: #4A5568;
  }

  .amount-cell {
    font-weight: 600;
    white-space: nowrap;
    width: 120px;
  }

  .amount-cell.income {
    color: #38A169;
  }

  .amount-cell.expense {
    color: #E53E3E;
  }

  .actions-cell {
    width: 100px;
    text-align: right;
    white-space: nowrap;
  }

  .transaction-actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.5rem;
  }

  .btn-edit, .btn-delete {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 1rem;
    width: 32px;
    height: 32px;
    border-radius: 0.25rem;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s;
  }

  .btn-edit {
    color: #4299E1;
  }

  .btn-edit:hover {
    background-color: #EBF8FF;
  }

  .btn-delete {
    color: #E53E3E;
    opacity: 0.6;
  }

  .btn-delete:hover {
    background-color: #FFF5F5;
    opacity: 1;
  }

  .btn-delete.always-visible {
    opacity: 1;
  }

  /* No data message */
  .no-data {
    text-align: center;
    padding: 2rem;
    color: #718096;
    font-style: italic;
  }
`;

// Apply the styles to the document
export const applyDonutChartStyles = () => {
  if (typeof document !== 'undefined') {
    // Check if style already exists
    const existingStyle = document.getElementById('donut-chart-styles');
    if (!existingStyle) {
      const styleElement = document.createElement('style');
      styleElement.id = 'donut-chart-styles';
      styleElement.textContent = donutChartStyles;
      document.head.appendChild(styleElement);
    }
  }
};

// Apply budget planner styles to the document
export const applyBudgetPlannerStyles = () => {
  if (typeof document !== 'undefined') {
    // Check if style already exists
    const existingStyle = document.getElementById('budget-planner-styles');
    if (!existingStyle) {
      const styleElement = document.createElement('style');
      styleElement.id = 'budget-planner-styles';
      styleElement.textContent = budgetPlannerStyles;
      document.head.appendChild(styleElement);
    }
  }
};

// Apply transaction list styles to the document
export const applyTransactionListStyles = () => {
  if (typeof document !== 'undefined') {
    // Check if style already exists
    const existingStyle = document.getElementById('transaction-list-styles');
    if (!existingStyle) {
      const styleElement = document.createElement('style');
      styleElement.id = 'transaction-list-styles';
      styleElement.textContent = transactionListStyles;
      document.head.appendChild(styleElement);
    }
  }
}; 