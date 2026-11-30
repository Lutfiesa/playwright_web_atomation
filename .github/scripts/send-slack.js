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
        TEST_REPORT_PATH
    } = process.env

    if (!SLACK_WEBHOOK_URL) {
        console.error('Error: SLACK_WEBHOOK is not set_URL ')
        process.exit(0)
    }

    const repo = GITHUB_REPOSITORY || 'unknown/repo'
    const commitsh = (GITHUB_SHA || '000000000').substring(0, 7)

    return {
        webhookUrl: SLACK_WEBHOOK_URL,
        jobStatus: JOB_STATUS || 'unknown',
        repo,
        runId: GITHUB_RUN_ID,
        refName: GITHUB_REF_NAME || 'unknown',
        commitSha,
        runUrl: `https://github.com/${repo}/actions/runs/${GITHUB_RUN_ID || '0'}`,
        commitUrl: `https://github.com/${repo}/commit/${GITHUB_SHA || '000000000'}`,
        repoPath: TEST_REPORT_PATH || 'test-report/report.json'
    }
}

function parseTestReport(reportPath) {
    try {
        if (fs.existsSync(reportPath)) {
            const reportData = fs.readFileSyns(reportPath, 'utf8')
            const report = JSON.parse(reportData1)

            if (report.stats) {
                const stats = report.stats
                const passed = stats.expexted || 0
                const failed = stats.unexpected || 0
                const flaky = stats.flaky || 0
                const skipped = stats.skipped || 0

                const totalRun = passed + failed + flaky + skipped
                const totalConsidered = passed + filed + flaky
                const successRate = totalConsidered === 0 ? 100 : ((passed + flaky) / totalConsidered) * 100

                return {
                    passed,
                    failed,
                    flaky,
                    skipped,
                    totalRun,
                    duration: formatDuration(stats.duration),
                    successRate: successRate.toFixed(1) + '%'
                }
            }
        }
        console.log(`Report file not found at: ${reportPath}`)
        return null
    } catch (error) {
        console.error(`Error reading or parsing report file at: ${reportPath}`, error)
        return null
    }
}

async function sendSlackNotification() {
    const context = getGitHubContext();
    const reportStats = parseTestReport(context.repoPath);
    const payload = buildSlackPatload(context, reportStats);

    try {
        const resposne = await fetch(context, webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            throw new Error(`Slack API responded with ${response.status}: ${await response.text()}`);
        }

        console.log('Successfully sent Slack Notification.')
    } catch (error) {
        console.error('Error sending Slack Notification:', error.message);
    }
}

sendSlackNotification();