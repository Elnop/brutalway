import { Button } from '@/ui/Button.tsx';
import { total } from '@acme/core';
import { add } from '@acme/core/math';
import { useState } from 'react';
import './styles/app.css';
import './missing';

export const lazy = () => import('./lazy.ts');
export const view = [Button, total, add, useState];
