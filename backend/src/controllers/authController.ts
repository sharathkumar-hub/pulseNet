import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { User, IUser, UserRole } from '../models/User.js';

const JWT_SECRET = process.env.JWT_SECRET || 'pulsenet_secure_emergency_response_jwt_secret_2026_cse';

function generateToken(user: IUser): string {
  return jwt.sign(
    {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      name: user.name,
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function sanitizeUser(user: IUser) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    avatar: user.avatar,
    locality: user.locality,
    bloodGroup: user.bloodGroup,
    organizationName: user.organizationName,
    licenseNo: user.licenseNo,
    authProvider: user.authProvider,
    isVerified: user.isVerified,
    createdAt: user.createdAt,
  };
}

export async function register(req: Request, res: Response): Promise<void> {
  try {
    const { name, email, password, role, phone, locality, bloodGroup, organizationName, licenseNo } = req.body;

    if (!email || !password || !name) {
      res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
      return;
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      res.status(400).json({ success: false, message: 'An account with this email address already exists.' });
      return;
    }

    const validRole: UserRole = ['PATIENT', 'DONOR', 'PHARMACY', 'HOSPITAL', 'BLOOD_BANK', 'ADMIN'].includes(role)
      ? role
      : 'PATIENT';

    const newUser = new User({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: validRole,
      phone: phone || '',
      locality: locality || 'Central Metro Area',
      bloodGroup: bloodGroup || 'O+',
      organizationName,
      licenseNo,
      authProvider: 'LOCAL',
      isVerified: validRole === 'PATIENT',
    });

    await newUser.save();
    const token = generateToken(newUser);

    res.status(201).json({
      success: true,
      message: 'Account registered successfully.',
      token,
      user: sanitizeUser(newUser),
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: `Registration failed: ${err.message}` });
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { email, password, role: requestedRole } = req.body;

    if (!email || !password) {
      res.status(400).json({ success: false, message: 'Email and password are required.' });
      return;
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) {
      res.status(401).json({ success: false, message: 'Invalid email or password.' });
      return;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      res.status(401).json({ success: false, message: 'Invalid email or password.' });
      return;
    }

    // SECURITY: Role is ALWAYS taken from the trusted database record.
    // If the frontend submitted a role that does not match the actual account role,
    // reject the login to prevent role confusion / privilege escalation.
    if (requestedRole && requestedRole !== user.role) {
      res.status(403).json({
        success: false,
        message: `This account is registered as "${user.role}". Please select the correct role and try again.`,
        actualRole: user.role,
      });
      return;
    }

    const token = generateToken(user);
    res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      token,
      user: sanitizeUser(user),
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: `Login failed: ${err.message}` });
  }
}

export async function getMe(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ authenticated: false, message: 'Not authenticated.' });
      return;
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      res.status(404).json({ authenticated: false, message: 'User account not found.' });
      return;
    }

    res.status(200).json({
      authenticated: true,
      user: sanitizeUser(user),
    });
  } catch (err: any) {
    res.status(500).json({ authenticated: false, message: err.message });
  }
}

export async function updateProfile(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated.' });
      return;
    }

    const { name, phone, locality, bloodGroup, organizationName, licenseNo } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) {
      res.status(404).json({ success: false, message: 'User account not found.' });
      return;
    }

    if (name) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();
    if (locality) user.locality = locality.trim();
    if (bloodGroup) user.bloodGroup = bloodGroup;
    if (organizationName !== undefined) user.organizationName = organizationName;
    if (licenseNo !== undefined) user.licenseNo = licenseNo;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully in MongoDB.',
      user: sanitizeUser(user),
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: `Profile update failed: ${err.message}` });
  }
}

export async function logout(req: Request, res: Response): Promise<void> {
  res.status(200).json({
    success: true,
    message: 'Successfully logged out.',
  });
}

export async function getOAuthStatus(req: Request, res: Response): Promise<void> {
  const googleConfigured = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
  const githubConfigured = Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET);
  const linkedinConfigured = Boolean(process.env.LINKEDIN_CLIENT_ID && process.env.LINKEDIN_CLIENT_SECRET);

  res.status(200).json({
    providers: {
      google: {
        configured: googleConfigured,
        name: 'Google',
        loginUrl: googleConfigured ? '/api/auth/google' : null,
        hint: googleConfigured ? 'Ready' : 'Add GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET to backend/.env',
      },
      github: {
        configured: githubConfigured,
        name: 'GitHub',
        loginUrl: githubConfigured ? '/api/auth/github' : null,
        hint: githubConfigured ? 'Ready' : 'Add GITHUB_CLIENT_ID & GITHUB_CLIENT_SECRET to backend/.env',
      },
      linkedin: {
        configured: linkedinConfigured,
        name: 'LinkedIn',
        loginUrl: linkedinConfigured ? '/api/auth/linkedin' : null,
        hint: linkedinConfigured ? 'Ready' : 'Add LINKEDIN_CLIENT_ID & LINKEDIN_CLIENT_SECRET to backend/.env',
      },
    },
  });
}

// OAuth Handlers
export async function initiateOAuth(req: Request, res: Response): Promise<void> {
  const provider = (typeof req.params.provider === 'string' ? req.params.provider : '').toUpperCase();
  const clientId =
    provider === 'GOOGLE'
      ? process.env.GOOGLE_CLIENT_ID
      : provider === 'GITHUB'
      ? process.env.GITHUB_CLIENT_ID
      : process.env.LINKEDIN_CLIENT_ID;

  if (!clientId) {
    res.status(400).json({
      success: false,
      configured: false,
      message: `${provider} OAuth is not configured. Please provide ${provider}_CLIENT_ID and ${provider}_CLIENT_SECRET in backend/.env`,
    });
    return;
  }

  // Redirect to official provider OAuth authorization endpoint
  if (provider === 'GOOGLE') {
    const redirectUri = process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/auth/google/callback';
    const scope = encodeURIComponent('openid profile email');
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(
      redirectUri
    )}&response_type=code&scope=${scope}&prompt=select_account`;
    res.redirect(authUrl);
  } else if (provider === 'GITHUB') {
    const redirectUri = process.env.GITHUB_CALLBACK_URL || 'http://localhost:5000/api/auth/github/callback';
    const authUrl = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(
      redirectUri
    )}&scope=user:email`;
    res.redirect(authUrl);
  } else {
    res.status(400).json({ success: false, message: `Unsupported OAuth provider: ${provider}` });
  }
}
