export function calculateMonthlyPayment(
  principal: number,
  annualRate: number,
  termInMonths: number
): number {
  const monthlyRate = annualRate / 100 / 12;
  const payment = principal * 
    (monthlyRate * Math.pow(1 + monthlyRate, termInMonths)) /
    (Math.pow(1 + monthlyRate, termInMonths) - 1);
  return Math.round(payment * 100) / 100;
}

export function generatePaymentSchedule(
  loanId: string,
  principal: number,
  annualRate: number,
  termInMonths: number,
  startDate: Date
) {
  const monthlyRate = annualRate / 100 / 12;
  const monthlyPayment = calculateMonthlyPayment(principal, annualRate, termInMonths);
  const schedule = [];
  let remainingBalance = principal;

  for (let i = 1; i <= termInMonths; i++) {
    const interestAmount = remainingBalance * monthlyRate;
    const principalAmount = monthlyPayment - interestAmount;
    remainingBalance -= principalAmount;

    const dueDate = new Date(startDate);
    dueDate.setMonth(dueDate.getMonth() + i);

    schedule.push({
      id: `${loanId}-payment-${i}`,
      loanId,
      paymentNumber: i,
      dueDate,
      principalAmount: Math.round(principalAmount * 100) / 100,
      interestAmount: Math.round(interestAmount * 100) / 100,
      totalAmount: monthlyPayment,
      status: 'pending' as const
    });
  }

  return schedule;
}

export function calculateDaysOverdue(dueDate: Date): number {
  const today = new Date();
  const timeDiff = today.getTime() - dueDate.getTime();
  return Math.floor(timeDiff / (1000 * 3600 * 24));
}

export function calculateLateInterest(
  overdueAmount: number,
  daysOverdue: number,
  penaltyRate: number
): number {
  return (overdueAmount * penaltyRate / 100 / 365) * daysOverdue;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0
  }).format(amount);
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) {
    return '';
  }
  
  let dateObj: Date;
  
  if (typeof date === 'string') {
    dateObj = new Date(date);
  } else {
    dateObj = date;
  }
  
  // Check if the date is valid
  if (isNaN(dateObj.getTime())) {
    return '';
  }
  
  return new Intl.DateTimeFormat('es-CO', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(dateObj);
}