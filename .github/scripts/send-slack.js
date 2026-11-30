const fs = require('fs');

function formatDuration(miliseconds) {
    const seconds = Math.floor(miliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
        return hours + 'j ' + (minutes % 60) + 'm ' + (seconds % 60) + 'd';
    } else if (minutes > 0) {
        return minutes + 'm ' + (seconds % 60) + 'd';
    } else {
        return seconds + 'd';
    }
}

function getGitHubContext() {
    const {
        SLACK_WEBHOOK_URL,
        GITHUB_REPOSITORY,
        GITHUB_RUN_ID,
        GITHUB_REF_NAME,
        GITHUB_SHA,
        JOB_STATUS,
        TEST_REPORT_PATH,
        PAGES_URL
    } = process.env;

    if (!SLACK_WEBHOOK_URL) {
        console.error('Error: SLACK_WEBHOOK_URL is not set');
        process.exit(0);
    }

    const repo = GITHUB_REPOSITORY || 'unknown/repo';
    const commitSha = (GITHUB_SHA || '000000000').substring(0, 7);

    // Membentuk URL GitHub Pages otomatis berdasarkan nama repositori:
    // Format: https://<username>.github.io/<nama-repo>/
    const [owner, repoName] = repo.split('/');
    const defaultPagesUrl = (owner && repoName && owner !== 'unknown')
        ? `https://${owner.toLowerCase()}.github.io/${repoName}/`
        : '';
    const pagesUrl = PAGES_URL || defaultPagesUrl;

    return {
        webhookUrl: SLACK_WEBHOOK_URL,
        jobStatus: JOB_STATUS || 'unknown',
        repo,
        runId: GITHUB_RUN_ID,
        refName: GITHUB_REF_NAME || 'unknown',
        commitSha,
        runUrl: `https://github.com/${repo}/actions/runs/${GITHUB_RUN_ID || '0'}`,
        commitUrl: `https://github.com/${repo}/commit/${GITHUB_SHA || '000000000'}`,
        repoPath: TEST_REPORT_PATH || 'playwright-report/report.json',
        pagesUrl
    };
}

function parseTestReport(reportPath) {
    try {
        if (fs.existsSync(reportPath)) {
            const reportData = fs.readFileSync(reportPath, 'utf8');
            const report = JSON.parse(reportData);

            if (report.stats) {
                const stats = report.stats;
                const passed = stats.expected || 0;
                const failed = stats.unexpected || 0;
                const flaky = stats.flaky || 0;
                const skipped = stats.skipped || 0;

                const totalRun = passed + failed + flaky + skipped;
                const totalConsidered = passed + failed + flaky;
                const successRate = totalConsidered === 0 ? 100 : ((passed + flaky) / totalConsidered) * 100;

                return {
                    passed,
                    failed,
                    flaky,
                    skipped,
                    totalRun,
                    duration: formatDuration(stats.duration || 0),
                    successRate: successRate.toFixed(1) + '%'
                };
            }
        }
        console.log(`Report file not found at: ${reportPath}`);
        return null;
    } catch (error) {
        console.error(`Error reading or parsing report file at: ${reportPath}`, error);
        return null;
    }
}

function buildSlackPayload(context, reportStats) {
    const isSuccess = context.jobStatus.toLowerCase() === 'success';
    const statusEmoji = isSuccess ? '✅' : '❌';
    const statusColor = isSuccess ? '#2eb886' : '#a30200';

    let summary = `*Status:* ${context.jobStatus.toUpperCase()} ${statusEmoji}\n`;
    summary += `*Repository:* ${context.repo}\n`;
    summary += `*Branch:* ${context.refName}\n`;
    summary += `*Commit:* <${context.commitUrl}|${context.commitSha}>\n`;
    summary += `*Run URL:* <${context.runUrl}|View Run #${context.runId}>\n`;

    if (reportStats) {
        summary += `\n*Test Results:*\n`;
        summary += `• Passed: ${reportStats.passed}\n`;
        summary += `• Failed: ${reportStats.failed}\n`;
        summary += `• Flaky: ${reportStats.flaky}\n`;
        summary += `• Skipped: ${reportStats.skipped}\n`;
        summary += `• Total Run: ${reportStats.totalRun}\n`;
        summary += `• Success Rate: ${reportStats.successRate}\n`;
        summary += `• Duration: ${reportStats.duration}\n`;
    }

    const blocks = [
        {
            type: 'section',
            text: {
                type: 'mrkdwn',
                text: summary
            }
        }
    ];

    // Tombol Interaktif (Button Elements) di Slack
    const elements = [];

    // 1. Tombol untuk langsung membuka GitHub Pages Report
    if (context.pagesUrl) {
        elements.push({
            type: 'button',
            text: {
                type: 'plain_text',
                text: '📊 View Playwright Report',
                emoji: true
            },
            url: context.pagesUrl,
            style: 'primary' // Tombol berwarna hijau terang
        });
    }

    // 2. Tombol untuk melihat detail workflow di GitHub Actions
    if (context.runUrl) {
        elements.push({
            type: 'button',
            text: {
                type: 'plain_text',
                text: '🔍 View GitHub Run',
                emoji: true
            },
            url: context.runUrl
        });
    }

    if (elements.length > 0) {
        blocks.push({
            type: 'actions',
            elements: elements
        });
    }

    return {
        text: `Playwright Test Run ${context.jobStatus.toUpperCase()} for ${context.repo}`,
        attachments: [
            {
                color: statusColor,
                blocks: blocks
            }
        ]
    };
}

async function sendSlackNotification() {
    const context = getGitHubContext();
    const reportStats = parseTestReport(context.repoPath);
    const payload = buildSlackPayload(context, reportStats);

    try {
        const response = await fetch(context.webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            throw new Error(`Slack API responded with ${response.status}: ${await response.text()}`);
        }

        console.log('Successfully sent Slack Notification.');
    } catch (error) {
        console.error('Error sending Slack Notification:', error.message);
    }
}

sendSlackNotification();
