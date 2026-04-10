function validateAuthPayload(req, res, next) {
  const { name, email, password } = req.body;
  const isRegisterRoute = req.path.includes('register');

  if (isRegisterRoute && (!name || name.length < 2)) {
    return res.status(400).json({ error: 'Nome deve ter ao menos 2 caracteres' });
  }

  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'E-mail inválido' });
  }

  if (!password || password.length < 6) {
    return res.status(400).json({ error: 'Senha deve ter ao menos 6 caracteres' });
  }

  return next();
}

module.exports = { validateAuthPayload };
