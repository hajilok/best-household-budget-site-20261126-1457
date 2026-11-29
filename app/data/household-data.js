// Reconciled household dataset for Brooks Household (Elena & Samira Brooks, Tacoma, WA).
// All figures across months, envelopes, bills, goals, and debts reconcile to the dollar.

export const HOUSEHOLD_PROFILE = {
  name: 'Brooks Household',
  members: ['Shared', 'Elena', 'Samira'],
  location: 'Tacoma, WA',
  currentMonth: '2026-11',
  todayIso: '2026-11-26',
  checkingBalance: 4180,
};

export const INITIAL_ENVELOPES = [
  { id: 'housing', name: 'Mortgage & HOA', group: 'needs', budget: 2150, color: '#1b4d42', rollover: false },
  { id: 'childcare', name: 'Preschool & Care', group: 'needs', budget: 980, color: '#2b6b5c', rollover: false },
  { id: 'groceries', name: 'Groceries & Market', group: 'needs', budget: 780, color: '#3b8c6e', rollover: false },
  { id: 'utilities', name: 'Power, Water & Fiber', group: 'needs', budget: 290, color: '#4c7c9b', rollover: true },
  { id: 'transport', name: 'Transit, Fuel & Auto', group: 'needs', budget: 260, color: '#618985', rollover: true },
  { id: 'healthcare', name: 'Health & Pharmacy', group: 'needs', budget: 160, color: '#7ea172', rollover: true },
  { id: 'dining', name: 'Dining & Coffee', group: 'wants', budget: 300, color: '#be3f32', rollover: false },
  { id: 'household', name: 'Home & Supplies', group: 'wants', budget: 380, color: '#c87a19', rollover: true },
  { id: 'family', name: 'Kids & Activities', group: 'wants', budget: 340, color: '#d49a3a', rollover: false },
  { id: 'personal', name: 'Fitness, Media & Gifts', group: 'wants', budget: 440, color: '#8b6f47', rollover: true },
  { id: 'savings', name: 'Savings & Sinking Funds', group: 'savings', budget: 1520, color: '#257a5b', rollover: true },
  { id: 'debt', name: 'Debt Payments', group: 'savings', budget: 580, color: '#355c7d', rollover: false },
];

export const INITIAL_TRANSACTIONS = [
  // November 2026 Income ($8,420)
  { id: 'tx-101', date: '2026-11-01', merchant: 'Cascade Health Payroll', category: 'income', amount: 2410, type: 'income', member: 'Elena' },
  { id: 'tx-102', date: '2026-11-06', merchant: 'Sound Transit Payroll', category: 'income', amount: 1800, type: 'income', member: 'Samira' },
  { id: 'tx-103', date: '2026-11-15', merchant: 'Cascade Health Payroll', category: 'income', amount: 2410, type: 'income', member: 'Elena' },
  { id: 'tx-104', date: '2026-11-20', merchant: 'Sound Transit Payroll', category: 'income', amount: 1800, type: 'income', member: 'Samira' },

  // November 2026 Expenses — Needs ($4,410)
  { id: 'tx-105', date: '2026-11-01', merchant: 'Rainier Credit Union Mortgage', category: 'housing', amount: 1985, type: 'expense', member: 'Shared' },
  { id: 'tx-106', date: '2026-11-02', merchant: 'North End Townhome HOA', category: 'housing', amount: 165, type: 'expense', member: 'Shared' },
  { id: 'tx-107', date: '2026-11-03', merchant: 'Cedar Grove Early Learning', category: 'childcare', amount: 980, type: 'expense', member: 'Shared' },
  { id: 'tx-108', date: '2026-11-03', merchant: 'WinCo Foods Weekly Shop', category: 'groceries', amount: 184, type: 'expense', member: 'Elena' },
  { id: 'tx-109', date: '2026-11-09', merchant: 'Trader Joe\'s Produce & Pantry', category: 'groceries', amount: 162, type: 'expense', member: 'Samira' },
  { id: 'tx-110', date: '2026-11-16', merchant: 'Metropolitan Market & Bakery', category: 'groceries', amount: 196, type: 'expense', member: 'Elena' },
  { id: 'tx-111', date: '2026-11-23', merchant: 'WinCo Holiday Grocery Run', category: 'groceries', amount: 172, type: 'expense', member: 'Shared' },
  { id: 'tx-112', date: '2026-11-08', merchant: 'Tacoma Public Utilities Water', category: 'utilities', amount: 94, type: 'expense', member: 'Shared' },
  { id: 'tx-113', date: '2026-11-12', merchant: 'Puget Sound Natural Gas', category: 'utilities', amount: 82, type: 'expense', member: 'Shared' },
  { id: 'tx-114', date: '2026-11-14', merchant: 'Mobile Family Plan (2 Lines)', category: 'utilities', amount: 72, type: 'expense', member: 'Shared' },
  { id: 'tx-115', date: '2026-11-05', merchant: 'ORCA Regional Transit Pass', category: 'transport', amount: 99, type: 'expense', member: 'Samira' },
  { id: 'tx-116', date: '2026-11-11', merchant: 'Costco Fuel Station', category: 'transport', amount: 58, type: 'expense', member: 'Elena' },
  { id: 'tx-117', date: '2026-11-21', merchant: 'Costco Fuel Station', category: 'transport', amount: 55, type: 'expense', member: 'Elena' },
  { id: 'tx-118', date: '2026-11-13', merchant: 'MultiCare Pediatric Copay', category: 'healthcare', amount: 45, type: 'expense', member: 'Elena' },
  { id: 'tx-119', date: '2026-11-19', merchant: 'Bartell Drugs Pharmacy', category: 'healthcare', amount: 61, type: 'expense', member: 'Samira' },

  // November 2026 Expenses — Wants ($1,230)
  { id: 'tx-120', date: '2026-11-04', merchant: 'Bluebeard Coffee Roasters', category: 'dining', amount: 34, type: 'expense', member: 'Elena' },
  { id: 'tx-121', date: '2026-11-08', merchant: 'Moshi Moshi Ramen Night', category: 'dining', amount: 88, type: 'expense', member: 'Shared' },
  { id: 'tx-122', date: '2026-11-15', merchant: 'Wooden City Anniversary Dinner', category: 'dining', amount: 146, type: 'expense', member: 'Shared' },
  { id: 'tx-123', date: '2026-11-22', merchant: 'Taco Street & Weekend Bakery', category: 'dining', amount: 100, type: 'expense', member: 'Samira' },
  { id: 'tx-124', date: '2026-11-07', merchant: 'McLendon Hardware Weatherstrip', category: 'household', amount: 118, type: 'expense', member: 'Samira' },
  { id: 'tx-125', date: '2026-11-18', merchant: 'Costco Paper & Cleaning Bulk', category: 'household', amount: 178, type: 'expense', member: 'Shared' },
  { id: 'tx-126', date: '2026-11-10', merchant: 'YMCA Youth Swim Lessons', category: 'family', amount: 124, type: 'expense', member: 'Elena' },
  { id: 'tx-127', date: '2026-11-20', merchant: 'Point Defiance Zoo & Books', category: 'family', amount: 130, type: 'expense', member: 'Shared' },
  { id: 'tx-128', date: '2026-11-06', merchant: 'Neighborhood Climbing Gym', category: 'personal', amount: 112, type: 'expense', member: 'Samira' },
  { id: 'tx-129', date: '2026-11-17', merchant: 'Streaming & Cloud Storage', category: 'personal', amount: 46, type: 'expense', member: 'Shared' },
  { id: 'tx-130', date: '2026-11-24', merchant: 'Early Family Holiday Gifts', category: 'personal', amount: 154, type: 'expense', member: 'Elena' },

  // November 2026 Savings Transfers & Debt ($2,100)
  { id: 'tx-131', date: '2026-11-15', merchant: 'Emergency High-Yield Reserve', category: 'savings', amount: 850, type: 'expense', member: 'Shared' },
  { id: 'tx-132', date: '2026-11-16', merchant: 'Roof & Home Maintenance Fund', category: 'savings', amount: 420, type: 'expense', member: 'Shared' },
  { id: 'tx-133', date: '2026-11-20', merchant: 'Summer Family Trip Sinking Fund', category: 'savings', amount: 250, type: 'expense', member: 'Shared' },
  { id: 'tx-134', date: '2026-11-10', merchant: 'BECU Subaru Auto Loan', category: 'debt', amount: 360, type: 'expense', member: 'Shared' },
  { id: 'tx-135', date: '2026-11-18', merchant: 'Federal Student Loan Servicer', category: 'debt', amount: 220, type: 'expense', member: 'Elena' },

  // October 2026 Summary Transactions ($8,420 income, $5,520 living, $580 debt, $1,580 savings)
  { id: 'tx-201', date: '2026-10-01', merchant: 'Cascade Health Payroll', category: 'income', amount: 4820, type: 'income', member: 'Elena' },
  { id: 'tx-202', date: '2026-10-15', merchant: 'Sound Transit Payroll', category: 'income', amount: 3600, type: 'income', member: 'Samira' },
  { id: 'tx-203', date: '2026-10-01', merchant: 'Mortgage & Townhome HOA', category: 'housing', amount: 2150, type: 'expense', member: 'Shared' },
  { id: 'tx-204', date: '2026-10-03', merchant: 'Cedar Grove Early Learning', category: 'childcare', amount: 980, type: 'expense', member: 'Shared' },
  { id: 'tx-205', date: '2026-10-14', merchant: 'October Groceries Total', category: 'groceries', amount: 745, type: 'expense', member: 'Shared' },
  { id: 'tx-206', date: '2026-10-18', merchant: 'Utilities, Gas & Fiber', category: 'utilities', amount: 268, type: 'expense', member: 'Shared' },
  { id: 'tx-207', date: '2026-10-19', merchant: 'Transit & Fuel', category: 'transport', amount: 238, type: 'expense', member: 'Elena' },
  { id: 'tx-208', date: '2026-10-20', merchant: 'Dental & Pharmacy', category: 'healthcare', amount: 142, type: 'expense', member: 'Shared' },
  { id: 'tx-209', date: '2026-10-21', merchant: 'Restaurants & Coffee', category: 'dining', amount: 274, type: 'expense', member: 'Shared' },
  { id: 'tx-210', date: '2026-10-22', merchant: 'Home Autumn Maintenance', category: 'household', amount: 318, type: 'expense', member: 'Samira' },
  { id: 'tx-211', date: '2026-10-24', merchant: 'Swim & Fall Outings', category: 'family', amount: 215, type: 'expense', member: 'Elena' },
  { id: 'tx-212', date: '2026-10-26', merchant: 'Gym, Books & Media', category: 'personal', amount: 190, type: 'expense', member: 'Samira' },
  { id: 'tx-213', date: '2026-10-15', merchant: 'Emergency & Sinking Transfers', category: 'savings', amount: 1580, type: 'expense', member: 'Shared' },
  { id: 'tx-214', date: '2026-10-18', merchant: 'Auto & Student Debt Payments', category: 'debt', amount: 580, type: 'expense', member: 'Shared' },

  // September 2026 Summary Transactions ($8,260 income, $5,690 living, $580 debt, $1,420 savings)
  { id: 'tx-301', date: '2026-09-01', merchant: 'Cascade Health Payroll', category: 'income', amount: 4720, type: 'income', member: 'Elena' },
  { id: 'tx-302', date: '2026-09-15', merchant: 'Sound Transit Payroll', category: 'income', amount: 3540, type: 'income', member: 'Samira' },
  { id: 'tx-303', date: '2026-09-01', merchant: 'Mortgage & Townhome HOA', category: 'housing', amount: 2150, type: 'expense', member: 'Shared' },
  { id: 'tx-304', date: '2026-09-03', merchant: 'Cedar Grove Early Learning', category: 'childcare', amount: 980, type: 'expense', member: 'Shared' },
  { id: 'tx-305', date: '2026-09-16', merchant: 'September Groceries', category: 'groceries', amount: 762, type: 'expense', member: 'Shared' },
  { id: 'tx-306', date: '2026-09-18', merchant: 'Power, Water & Fiber', category: 'utilities', amount: 254, type: 'expense', member: 'Shared' },
  { id: 'tx-307', date: '2026-09-20', merchant: 'Transit & Tire Rotation', category: 'transport', amount: 314, type: 'expense', member: 'Samira' },
  { id: 'tx-308', date: '2026-09-21', merchant: 'Vision & Pharmacy', category: 'healthcare', amount: 168, type: 'expense', member: 'Elena' },
  { id: 'tx-309', date: '2026-09-22', merchant: 'Dining Out & Takeout', category: 'dining', amount: 292, type: 'expense', member: 'Shared' },
  { id: 'tx-310', date: '2026-09-24', merchant: 'School Supplies & Home', category: 'household', amount: 360, type: 'expense', member: 'Shared' },
  { id: 'tx-311', date: '2026-09-25', merchant: 'Youth Soccer & Gear', category: 'family', amount: 230, type: 'expense', member: 'Elena' },
  { id: 'tx-312', date: '2026-09-27', merchant: 'Gym & Streaming', category: 'personal', amount: 180, type: 'expense', member: 'Samira' },
  { id: 'tx-313', date: '2026-09-15', merchant: 'Reserve Transfers', category: 'savings', amount: 1420, type: 'expense', member: 'Shared' },
  { id: 'tx-314', date: '2026-09-18', merchant: 'Auto & Student Debt', category: 'debt', amount: 580, type: 'expense', member: 'Shared' },
];

export const HISTORICAL_CASHFLOW = [
  { key: '2026-06', label: 'Jun', income: 8180, spent: 6190, saved: 1990 },
  { key: '2026-07', label: 'Jul', income: 8260, spent: 6340, saved: 1920 },
  { key: '2026-08', label: 'Aug', income: 8260, spent: 6080, saved: 2180 },
];

// November 2026 paydays, reconciled to the income transactions above
// (tx-101..tx-104): Elena $2,410 on the 1st & 15th, Samira $1,800 on the 6th & 20th.
// Total $8,420 — shown as income markers on the bill calendar.
export const NOVEMBER_PAYDAYS = [
  { day: 1, amount: 2410, payer: 'Cascade Health Payroll', member: 'Elena' },
  { day: 6, amount: 1800, payer: 'Sound Transit Payroll', member: 'Samira' },
  { day: 15, amount: 2410, payer: 'Cascade Health Payroll', member: 'Elena' },
  { day: 20, amount: 1800, payer: 'Sound Transit Payroll', member: 'Samira' },
];

export const INITIAL_BILLS = [
  { id: 'bill-1', name: 'Rainier Mortgage', short: 'Mortgage', day: 1, amount: 1985, category: 'housing', autopay: true, paid: true },
  { id: 'bill-2', name: 'Townhome HOA Dues', short: 'HOA', day: 2, amount: 165, category: 'housing', autopay: true, paid: true },
  { id: 'bill-3', name: 'Cedar Grove Preschool', short: 'Preschool', day: 3, amount: 980, category: 'childcare', autopay: true, paid: true },
  { id: 'bill-4', name: 'ORCA Transit Pass', short: 'Transit', day: 5, amount: 99, category: 'transport', autopay: true, paid: true },
  { id: 'bill-5', name: 'Tacoma Water & Sewer', short: 'Water', day: 8, amount: 94, category: 'utilities', autopay: false, paid: true },
  { id: 'bill-6', name: 'Subaru Auto Loan', short: 'Auto', day: 10, amount: 360, category: 'debt', autopay: true, paid: true },
  { id: 'bill-7', name: 'Puget Sound Gas', short: 'Gas', day: 12, amount: 82, category: 'utilities', autopay: true, paid: true },
  { id: 'bill-8', name: 'Mobile Family Plan', short: 'Mobile', day: 14, amount: 72, category: 'utilities', autopay: true, paid: true },
  { id: 'bill-9', name: 'Federal Student Loan', short: 'Student', day: 18, amount: 220, category: 'debt', autopay: true, paid: true },
  { id: 'bill-10', name: 'Tacoma Fiber Internet', short: 'Fiber', day: 28, amount: 75, category: 'utilities', autopay: true, paid: false },
  { id: 'bill-11', name: 'Homeowners Insurance', short: 'Home Ins', day: 29, amount: 142, category: 'housing', autopay: false, paid: false },
  { id: 'bill-12', name: 'Kitchen Remodel Card Min', short: 'Card Min', day: 30, amount: 85, category: 'debt', autopay: false, paid: false },
];

export const INITIAL_GOALS = [
  { id: 'goal-ef', name: '6-Month Emergency Fund', saved: 23400, target: 27720, monthly: 850, targetDate: 'May 2027', kind: 'Reserve' },
  { id: 'goal-roof', name: 'Roof & Home Maintenance', saved: 5840, target: 8000, monthly: 420, targetDate: 'May 2027', kind: 'Sinking Fund' },
  { id: 'goal-trip', name: 'Olympic Peninsula Trip', saved: 2150, target: 3600, monthly: 250, targetDate: 'Jun 2027', kind: 'Family Goal' },
  { id: 'goal-gift', name: 'Holiday & Annual Gifts', saved: 1280, target: 1400, monthly: 120, targetDate: 'Dec 2026', kind: 'Sinking Fund' },
];

export const INITIAL_DEBTS = [
  { id: 'debt-dental', name: 'Family Dental 0% Plan', balance: 1120, apr: 0.0, minPayment: 70 },
  { id: 'debt-card', name: 'Kitchen Remodel Card', balance: 2860, apr: 19.4, minPayment: 85 },
  { id: 'debt-auto', name: 'Subaru Outback Auto Loan', balance: 9420, apr: 5.4, minPayment: 360 },
  { id: 'debt-stud', name: 'Federal Grad Student Loan', balance: 14850, apr: 4.6, minPayment: 220 },
];
