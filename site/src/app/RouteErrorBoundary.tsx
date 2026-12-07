import { Component } from 'react';
import type { ComponentType, ReactNode } from 'react';
import { boundaryStateFor } from '@/app/boundaryStateFor.ts';
import { RouteError } from '@/app/RouteError.tsx';

type RouteErrorBoundaryProps = {
  children: ReactNode;
  resetKey: string;
  frame: ComponentType<{ children: ReactNode }>;
};

type RouteErrorBoundaryState = {
  failed: boolean;
  resetKey: string;
};

export class RouteErrorBoundary extends Component<
  RouteErrorBoundaryProps,
  RouteErrorBoundaryState
> {
  override state: RouteErrorBoundaryState = { failed: false, resetKey: this.props.resetKey };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  static getDerivedStateFromProps(
    props: RouteErrorBoundaryProps,
    state: RouteErrorBoundaryState,
  ): RouteErrorBoundaryState {
    return boundaryStateFor(state, props.resetKey);
  }

  override render(): ReactNode {
    const Frame = this.props.frame;
    return this.state.failed ? (
      <Frame>
        <RouteError />
      </Frame>
    ) : (
      this.props.children
    );
  }
}
