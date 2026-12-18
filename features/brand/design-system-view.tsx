'use client';

import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, type TabOption } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { Dictionary } from '@/messages';

export function DesignSystemView({ dict }: { dict: Dictionary }) {
  const [activeTab, setActiveTab] = useState<'all' | 'fiat' | 'crypto'>('all');

  const tabs: readonly TabOption<'all' | 'fiat' | 'crypto'>[] = [
    { id: 'all', label: dict.markets.tabs.all },
    { id: 'fiat', label: dict.markets.tabs.fiat },
    { id: 'crypto', label: dict.markets.tabs.crypto },
  ];

  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-8 px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-2 border-b border-brand-border pb-6">
        <span className="font-mono text-xs font-semibold text-brand-lime" dir="ltr">
          {dict.brand.designSystem.eyebrow}
        </span>
        <h1 className="text-2xl font-bold text-brand-text sm:text-3xl">
          {dict.brand.designSystem.title}
        </h1>
        <p className="max-w-2xl text-sm text-brand-text-muted">
          {dict.brand.designSystem.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{dict.brand.designSystem.buttonsTitle}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-3">
            <Button variant="lime">Lime Primary</Button>
            <Button variant="primary">Surface Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{dict.brand.designSystem.badgesTitle}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-2.5">
            <Badge variant="lime">DEMO ACTIVE</Badge>
            <Badge variant="lime-outline">CONCEPT 01</Badge>
            <Badge variant="positive">+2.40%</Badge>
            <Badge variant="negative">-0.80%</Badge>
            <Badge variant="warning">Pending Review</Badge>
            <Badge variant="muted">Neutral</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{dict.brand.designSystem.inputsTitle}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Input defaultValue="2,500.00" dir="ltr" className="font-mono tabular-nums" />
            <Input defaultValue="Invalid input state" hasError />
            <Tabs options={tabs} value={activeTab} onChange={setActiveTab} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{dict.brand.designSystem.sampleTableTitle}</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <tr>
                  <TableHead>Asset</TableHead>
                  <TableHead>Rate (IRR)</TableHead>
                  <TableHead>Status</TableHead>
                </tr>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-mono font-semibold">USDT</TableCell>
                  <TableCell className="font-mono tabular-nums">68,150</TableCell>
                  <TableCell>
                    <Badge variant="positive">+1.08%</Badge>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-mono font-semibold">BTC</TableCell>
                  <TableCell className="font-mono tabular-nums">5,980,000,000</TableCell>
                  <TableCell>
                    <Badge variant="lime">Demo</Badge>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
