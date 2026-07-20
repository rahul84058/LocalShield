const admin = (req, res, next) => {
  if (req.user && req.user.role === 'Admin') {
    return next();
  }
  return res.status(403).json({ message: 'Access denied. Administrator privileges required.' });
};

const authority = (req, res, next) => {
  if (req.user && (req.user.role === 'Verified Local Authority' || req.user.isVerifiedAuthority)) {
    return next();
  }
  return res.status(403).json({ message: 'Access denied. Verified Local Authority privileges required.' });
};

module.exports = { admin, authority };
