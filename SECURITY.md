# Security policy

Wordbrace writes text from templates and values that you may not trust. It reads only the names that the host
declares, runs no code from a template, and escapes values for HTML and web addresses. It does not clean the
template's own HTML: somebody who may write an HTML template can write a `<script>` in it. Formats that a host
adds are the host's own code.

[The threat model](THREAT-MODEL.md) says who controls what, and which findings we want.

## Reporting a vulnerability

Use GitHub's private vulnerability reporting: open the repository's **Security** tab and choose **Report a vulnerability**. Please do not open a public issue for a security problem.

Include the version, the runtime and its version, and the smallest template, names and values that show the problem. Report privately a value that gets out of its place in HTML or an address, a template that reads a name it was not given, and a small template that takes very long or uses much memory. A wrong message or a wrong text is an ordinary bug.

## Supported versions

Only the latest release gets fixes.
