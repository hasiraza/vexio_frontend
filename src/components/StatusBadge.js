import React from 'react';

const statusMap = {
  // Compliance
  'Compliant': 'green',
  'Non-Compliant': 'red',
  'Warning': 'yellow',
  'Pending': 'gray',
  // Control
  'Effective': 'green',
  'Partially Effective': 'yellow',
  'Ineffective': 'red',
  'Not Tested': 'gray',
  // Risk
  'Open': 'red',
  'Mitigated': 'green',
  'Accepted': 'yellow',
  'Closed': 'gray',
  // Review
  'Scheduled': 'blue',
  'In Progress': 'yellow',
  'Completed': 'green',
  'Overdue': 'red',
  'Cancelled': 'gray',
  // Issue
  'Resolved': 'green',
  'Deferred': 'purple',
  // Doc
  'Current': 'green',
  'Outdated': 'red',
  'Under Review': 'yellow',
  'Archived': 'gray',
  // Priority / Risk Level
  'Critical': 'red',
  'High': 'red',
  'Medium': 'yellow',
  'Low': 'green',
};

export default function StatusBadge({ value, size = 'normal' }) {
  const color = statusMap[value] || 'gray';
  return (
    <span className={`badge badge-${color}`} style={size === 'sm' ? { fontSize: 10, padding: '2px 8px' } : {}}>
      {value}
    </span>
  );
}
