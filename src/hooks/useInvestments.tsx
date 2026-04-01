import { useState, useCallback, useEffect } from 'react';
import * as db from '@/services/database';
import type { UserInvestment, InvestmentPlan } from '@/types';

export function useInvestments(userId: string) {
  const [investments, setInvestments] = useState<UserInvestment[]>([]);
  const [activeInvestments, setActiveInvestments] = useState<UserInvestment[]>([]);
  const [completedInvestments, setCompletedInvestments] = useState<UserInvestment[]>([]);
  const [totalProfit, setTotalProfit] = useState(0);

  const loadInvestments = useCallback(() => {
    // Process any completed investments first
    db.processCompletedInvestments(userId);
    
    const userInvestments = db.getUserInvestments(userId);
    setInvestments(userInvestments);
    
    const active = userInvestments.filter(i => i.status === 'active');
    const completed = userInvestments.filter(i => i.status === 'completed');
    
    setActiveInvestments(active);
    setCompletedInvestments(completed);
    
    const profit = completed.reduce((sum, i) => sum + (i.expectedReturn - i.amount), 0);
    setTotalProfit(profit);
    
    return userInvestments;
  }, [userId]);

  const createInvestment = useCallback((plan: InvestmentPlan, amount: number) => {
    const user = db.getUserById(userId);
    if (!user) return { success: false, message: 'User not found' };
    if (user.balance < amount) return { success: false, message: 'Insufficient balance' };
    if (amount < plan.minAmount || amount > plan.maxAmount) {
      return { success: false, message: `Amount must be between ₱${plan.minAmount.toLocaleString()} and ₱${plan.maxAmount.toLocaleString()}` };
    }

    // Deduct balance
    db.updateUser(userId, { balance: user.balance - amount });

    // Create investment
    const expectedReturn = amount + (amount * plan.profitPercent / 100);
    const investment = db.createInvestment({
      userId,
      planId: plan.id,
      planName: plan.name,
      amount,
      profitPercent: plan.profitPercent,
      durationHours: plan.durationHours,
      expectedReturn
    });

    // Create transaction record
    db.createTransaction({
      userId,
      type: 'investment',
      amount,
      status: 'approved',
      description: `Investment in ${plan.name}`
    });

    loadInvestments();
    return { success: true, message: 'Investment created successfully', investment };
  }, [userId, loadInvestments]);

  // Auto-check for completed investments every minute
  useEffect(() => {
    loadInvestments();
    const interval = setInterval(loadInvestments, 60000);
    return () => clearInterval(interval);
  }, [loadInvestments]);

  return {
    investments,
    activeInvestments,
    completedInvestments,
    totalProfit,
    loadInvestments,
    createInvestment
  };
}
