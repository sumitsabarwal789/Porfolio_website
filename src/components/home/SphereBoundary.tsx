"use client";

import React from "react";

type Props = { fallback: React.ReactNode; children: React.ReactNode };

/** If the 3D sphere fails to start (e.g. WebGL context creation fails), show the fallback instead. */
export class SphereBoundary extends React.Component<Props, { hasFailed: boolean }> {
  state = { hasFailed: false };

  static getDerivedStateFromError() {
    return { hasFailed: true };
  }

  render() {
    return this.state.hasFailed ? this.props.fallback : this.props.children;
  }
}
