import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Textarea } from '../components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { MapPin, Clock, Calendar, Briefcase, ArrowLeft, Loader2 } from 'lucide-react';
import { getInternship, applyForInternship, getMyApplications } from '../services/api';
import { notifyError, notifySuccess, notifyWarning } from '../utils/toast';

export default function InternshipDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [internship, setInternship] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasApplied, setHasApplied] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [applyDialogOpen, setApplyDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [internshipRes, applicationsRes] = await Promise.all([
          getInternship(id),
          user ? getMyApplications() : Promise.resolve({ data: [] })
        ]);
        setInternship(internshipRes.data);
        if (user) {
          setHasApplied(applicationsRes.data.some((app) => app.internshipId._id === id || app.internshipId === id));
        }
      } catch (error) {
        console.error('Failed to fetch internship details:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, user]);

  if (!internship) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h1 className="text-2xl mb-4">Internship not found</h1>
        <Button onClick={() => navigate('/internships')}>
          Back to Internships
        </Button>
      </div>
    );
  }

  const handleApply = async () => {
    if (!user) {
      notifyWarning('Please sign in before applying for an internship.', 'Login required');
      navigate('/login');
      return;
    }

    if (user.role !== 'intern') { // Janushan uses 'intern' role
      notifyError('Only intern accounts can apply for internships.', 'Unauthorized');
      return;
    }

    if (!coverLetter.trim()) {
      notifyWarning('Please provide a cover letter before submitting.', 'Cover letter required');
      return;
    }

    setSubmitting(true);
    try {
      await applyForInternship({ internshipId: id, coverLetter });
      notifySuccess('Your internship application was submitted successfully.', 'Application submitted');
      setApplyDialogOpen(false);
      setCoverLetter('');
      setHasApplied(true);
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to submit application';
      if (message.toLowerCase().includes('already applied')) {
        notifyWarning(message, 'Duplicate application');
      } else {
        notifyError(message, 'Application failed');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="h-10 w-10 animate-spin text-[#18C08F]" />
      </div>
    );
  }

  return (
    <div className="py-12">
      <div className="container mx-auto px-4">
        <Button
          variant="ghost"
          className="mb-6"
          onClick={() => navigate('/internships')}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Internships
        </Button>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <CardTitle className="text-3xl mb-2">{internship.title}</CardTitle>
                    <CardDescription className="flex items-center gap-2 text-lg">
                      <Briefcase className="h-5 w-5" />
                      {internship.companyName}
                    </CardDescription>
                  </div>
                  <Badge
                    className={
                      internship.status === 'open'
                        ? 'bg-[#18C08F] text-white'
                        : 'bg-[#D92D20] text-white'
                    }
                  >
                    {internship.status === 'open' ? 'Open' : 'Closed'}
                  </Badge>
                </div>

                <div className="flex flex-wrap gap-2">
                  {internship.skills.map((skill) => (
                    <Badge key={skill} variant="secondary" className="bg-[#18C08F]/10 text-[#18C08F]">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="text-xl font-semibold mb-3 text-[#1F2A37]">
                    Job Description
                  </h3>
                  <p className="text-[#5B667A] whitespace-pre-line">
                    {internship.description}
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-semibold mb-3 text-[#1F2A37]">
                    Required Skills
                  </h3>
                  <ul className="space-y-2">
                    {internship.skills.map((skill) => (
                      <li key={skill} className="flex items-center gap-2 text-[#5B667A]">
                        <div className="w-2 h-2 bg-[#18C08F] rounded-full" />
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xl font-semibold mb-3 text-[#1F2A37]">
                    What You'll Learn
                  </h3>
                  <ul className="space-y-2 text-[#5B667A]">
                    <li className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-[#18C08F] rounded-full mt-2" />
                      Hands-on experience with real-world projects
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-[#18C08F] rounded-full mt-2" />
                      Mentorship from experienced professionals
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-[#18C08F] rounded-full mt-2" />
                      Industry best practices and workflows
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-[#18C08F] rounded-full mt-2" />
                      Networking opportunities
                    </li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Internship Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3 text-[#5B667A]">
                  <MapPin className="h-5 w-5 text-[#18C08F]" />
                  <div>
                    <p className="text-sm text-[#9AA4B2]">Location</p>
                    <p className="font-medium text-[#1F2A37]">{internship.location}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-[#5B667A]">
                  <Briefcase className="h-5 w-5 text-[#18C08F]" />
                  <div>
                    <p className="text-sm text-[#9AA4B2]">Type</p>
                    <p className="font-medium text-[#1F2A37] capitalize">{internship.type}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-[#5B667A]">
                  <Clock className="h-5 w-5 text-[#18C08F]" />
                  <div>
                    <p className="text-sm text-[#9AA4B2]">Duration</p>
                    <p className="font-medium text-[#1F2A37]">{internship.duration}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-[#5B667A]">
                  <Calendar className="h-5 w-5 text-[#18C08F]" />
                  <div>
                    <p className="text-sm text-[#9AA4B2]">Application Deadline</p>
                    <p className="font-medium text-[#1F2A37]">
                      {new Date(internship.deadline).toLocaleDateString('en-US', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                </div>

                <div className="pt-4">
                  {hasApplied ? (
                    <Button className="w-full" disabled>
                      Already Applied
                    </Button>
                  ) : internship.status === 'closed' ? (
                    <Button className="w-full" disabled>
                      Applications Closed
                    </Button>
                  ) : (
                    <Dialog open={applyDialogOpen} onOpenChange={setApplyDialogOpen}>
                      <DialogTrigger asChild>
                        <Button className="w-full bg-[#18C08F] hover:bg-[#15a87c]">
                          Apply Now
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Apply for {internship.title}</DialogTitle>
                          <DialogDescription>
                            Complete your application to submit to {internship.companyName}
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                          <div className="space-y-2">
                            <Label htmlFor="coverLetter">Cover Letter</Label>
                            <Textarea
                              id="coverLetter"
                              placeholder="Tell us why you're interested in this position..."
                              rows={6}
                              value={coverLetter}
                              onChange={(e) => setCoverLetter(e.target.value)}
                            />
                          </div>
                          <p className="text-sm text-[#9AA4B2]">
                            Your profile CV will be automatically attached to the application.
                          </p>
                        </div>
                        <div className="flex gap-3">
                          <Button
                            variant="outline"
                            className="flex-1"
                            onClick={() => setApplyDialogOpen(false)}
                          >
                            Cancel
                          </Button>
                          <Button
                            className="flex-1 bg-[#18C08F] hover:bg-[#15a87c]"
                            onClick={handleApply}
                            disabled={submitting}
                          >
                            {submitting ? 'Submitting...' : 'Submit Application'}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
