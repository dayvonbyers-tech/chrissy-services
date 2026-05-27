export const SERVICES = {
  TRASH_VALET: 'trash_valet',
  DOG_WALKING: 'dog_walking',
  COMBO: 'combo',
}

export const SERVICE_LABELS = {
  trash_valet: 'Trash Valet',
  dog_walking: 'Dog Walking',
  combo: 'Combo Service',
}

export const PRICING = {
  trash_valet: {
    weekly: 5,
    monthly: 12,
    description: 'Mon–Fri pickup',
  },
  dog_walking: {
    am: 8,
    pm: 8,
    both: 15,
    weekly: 75,
    monthly: 300,
    description: 'AM and/or PM walks',
  },
  combo: {
    trash_one_walk_weekly: 40,
    trash_am_pm_weekly: 75,
    monthly: 300,
    description: 'Trash + walks bundle — trash FREE on monthly',
  },
}

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']

export const PAYMENT_STATUS = {
  PAID: 'paid',
  UNPAID: 'unpaid',
  PENDING: 'pending',
}

export const APPROVAL_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
}

export const DOG_SIZES = ['Small (under 25 lbs)', 'Medium (25–50 lbs)', 'Large (50–80 lbs)', 'Extra Large (80+ lbs)']
export const TEMPERAMENTS = ['Friendly', 'Calm', 'Energetic', 'Shy', 'Reactive', 'Needs supervision']

export const SQUARE_PAYMENT_LINKS = {
  trash_weekly: 'https://square.link/u/PLACEHOLDER_TRASH_WEEKLY',
  trash_monthly: 'https://square.link/u/PLACEHOLDER_TRASH_MONTHLY',
  dog_am: 'https://square.link/u/PLACEHOLDER_DOG_AM',
  dog_pm: 'https://square.link/u/PLACEHOLDER_DOG_PM',
  dog_both: 'https://square.link/u/PLACEHOLDER_DOG_BOTH',
  combo_one_walk: 'https://square.link/u/PLACEHOLDER_COMBO_ONE',
  combo_am_pm: 'https://square.link/u/PLACEHOLDER_COMBO_AMPM',
  combo_monthly: 'https://square.link/u/PLACEHOLDER_COMBO_MONTHLY',
}
