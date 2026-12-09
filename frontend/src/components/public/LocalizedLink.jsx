import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';

const localizeTarget = (to, lang) => {
  if (typeof to !== 'string' || !to.startsWith('/')) return to;
  if (to.startsWith('/admin')) return to;

  const match = to.match(/^([^?#]*)([?#].*)?$/);
  const pathname = match?.[1] || '/';
  const suffix = match?.[2] || '';
  const unprefixedPath = pathname.replace(/^\/en(?=\/|$)/, '') || '/';
  const localizedPath = lang === 'en'
    ? `/en${unprefixedPath === '/' ? '' : unprefixedPath}`
    : unprefixedPath;
  return `${localizedPath}${suffix}`;
};

const LocalizedLink = ({ to, ...props }) => {
  const { lang } = useLanguage();
  return <Link to={localizeTarget(to, lang)} {...props} />;
};

export default LocalizedLink;
