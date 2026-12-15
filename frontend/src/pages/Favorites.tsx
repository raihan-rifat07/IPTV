import React from 'react';
import IPTVViewer from './IPTVViewer';

/* Favorites is the same KuRuMi shell, opened on the Favorites filter. */
export default function Favorites() {
  return <IPTVViewer initialFilter="fav" />;
}
