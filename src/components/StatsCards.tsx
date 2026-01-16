'use client';

import React from 'react';
import { Users, Mail, Clock, CheckCircle } from 'lucide-react';
import type { ContactStats } from '../types';

interface StatsCardsProps {
  stats: ContactStats;
}

export function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    { label: 'Total Contacts', value: stats.total, icon: Users, color: 'text-blue-600' },
    { label: 'New Messages', value: stats.new, icon: Mail, color: 'text-yellow-600' },
    { label: 'In Progress', value: stats.inProgress, icon: Clock, color: 'text-cyan-600' },
    { label: 'Resolved', value: stats.resolved, icon: CheckCircle, color: 'text-green-600' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div key={card.label} className="bg-white rounded-lg border-2 border-gray-200 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">{card.label}</span>
              <Icon className={`w-5 h-5 ${card.color}`} />
            </div>
            <div className="text-3xl font-bold text-gray-900">{card.value}</div>
          </div>
        );
      })}
    </div>
  );
}
