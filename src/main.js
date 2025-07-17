// Set up basic UI elements
const app = document.getElementById('app');
app.innerHTML = `
  <h1>🚀 Git Gud: Learn Git Commands!</h1>
  <div class="score">Score: <span id="score">0</span> points</div>
  <div class="progress-bar">
    <div id="progress-fill" class="progress-fill" style="width: 0%"></div>
  </div>
  <div id="tutorial-step">
    <p id="step-prompt"></p>
    <div class="command-explanation" id="command-explanation"></div>
    <div style="display: flex; align-items: center; justify-content: center; gap: 10px; flex-wrap: wrap;">
      <input id="command-input" type="text" placeholder="Enter git command..." />
      <button id="submit-btn">Execute Command</button>
      <div class="tooltip">
        <span>?</span>
        <span class="tooltip-text" id="command-help"></span>
      </div>
    </div>
    <div id="feedback"></div>
    <div id="repo-visual"></div>
  </div>
`;

const input = document.getElementById('command-input');
const button = document.getElementById('submit-btn');
const feedback = document.getElementById('feedback');
const repoVisual = document.getElementById('repo-visual');
const stepPrompt = document.getElementById('step-prompt');

// Create a git flow visualization area
let gitFlow = {
  mainBranch: null,
  featureBranch: null,
  commits: [],
  currentBranch: 'main'
};

// Tutorial steps with improved folder-based visuals
const steps = [
  {
    prompt: 'Type <span style="color:#42b983;font-weight:bold">git init</span> to start your repository.',
    command: 'git init',
    explanation: 'The git init command creates a new Git repository. It transforms your folder into a version-controlled workspace.',
    points: 10,
    help: 'This command creates a .git directory with subdirectories for objects, refs/heads, refs/tags, and template files.',
    action: () => {
      createVisualElement(`
        <div class="folder-icon">📁</div>
        <div class="folder-label">my-project/</div>
        <div class="git-status">Repository Initialized!</div>
        <div class="git-path">📁 .git/ folder created</div>
      `, 'bounceIn', 'repo-init');
      gitFlow.mainBranch = 'main';
      showFeedback('🎉 Great! You initialized a git repository. This creates a .git folder to track your project like a save game!', 'success');
    }
  },
  {
    prompt: 'Now add a file to staging with <span style="color:#42b983;font-weight:bold">git add file.txt</span>.',
    command: 'git add file.txt',
    explanation: 'The git add command moves files to the staging area. Think of it as preparing items for a checkpoint save.',
    points: 15,
    help: 'This command stages changes for the next commit. You can also use git add . to stage all changes.',
    action: () => {
      createVisualElement(`
        <div class="file-icon">📄</div>
        <div class="file-label">file.txt</div>
        <div class="stage-status">STAGED</div>
        <div class="git-path">Working → Staging Area</div>
      `, 'slideInUp', 'file-staged');
      showFeedback('✅ Nice! You staged file.txt. Files in staging are ready to be committed like items in your inventory!', 'success');
    }
  },
  {
    prompt: 'Commit your changes with <span style="color:#42b983;font-weight:bold">git commit -m "first commit"</span>.',
    command: 'git commit -m "first commit"',
    explanation: 'The git commit command creates a permanent snapshot of your staged changes. Like creating a checkpoint in a game!',
    points: 20,
    help: 'The -m flag allows you to add a commit message inline. Good commit messages are essential for project history.',
    action: () => {
      createGitCommit('first commit', 'main');
      showFeedback('🚀 Awesome! You made your first commit. Your changes are now permanently saved in git history!', 'success');
    }
  },
  {
    prompt: 'Create a new branch with <span style="color:#42b983;font-weight:bold">git branch feature</span>.',
    command: 'git branch feature',
    explanation: 'The git branch command creates a parallel development path. Like opening a new game save file!',
    points: 18,
    help: 'Branches are lightweight and cheap in Git. They are perfect for feature development, bug fixes, or experimentation.',
    action: () => {
      createGitBranch();
      showFeedback('🌟 You created a new branch! Branches let you develop features safely without affecting main.', 'success');
    }
  },
  {
    prompt: 'Switch to your new branch with <span style="color:#42b983;font-weight:bold">git checkout feature</span>.',
    command: 'git checkout feature',
    explanation: 'The git checkout command switches your workspace to a different branch. Like loading a different save file!',
    points: 15,
    help: 'After checkout, all your changes will be made on the feature branch. Modern Git also supports "git switch feature".',
    action: () => {
      gitFlow.currentBranch = 'feature';
      
      // Highlight the feature folder
      const branchStructure = document.getElementById('branch-structure');
      if (branchStructure) {
        const featureFolder = branchStructure.querySelector('.feature-folder');
        if (featureFolder) {
          featureFolder.classList.add('active-branch');
        }
      }
      
      createVisualElement(`
        <div class="switch-icon">🔄</div>
        <div class="switch-label">Switched to feature branch!</div>
        <div class="git-path">HEAD → feature/ 📂</div>
      `, 'rotateIn', 'checkout-feature');
      
      showFeedback('🚀 You are now working in the feature branch folder! All new changes will be isolated here.', 'success');
    }
  },
  {
    prompt: 'Add and commit a new feature with <span style="color:#42b983;font-weight:bold">git add feature.js && git commit -m "add feature"</span>.',
    command: 'git add feature.js && git commit -m "add feature"',
    explanation: 'Now you will add a new file and commit it on the feature branch. This shows how branches keep work separate.',
    points: 25,
    help: 'The && operator lets you run multiple commands in sequence. This is common in git workflows.',
    action: () => {
      // Find the feature folder in the branch structure and append the commit icon underneath it
      const branchStructure = document.getElementById('branch-structure');
      if (branchStructure) {
        const featureFolder = branchStructure.querySelector('.feature-folder');
        if (featureFolder) {
          // Create a small indicator showing the feature was added to this folder
          const featureIndicator = document.createElement('div');
          featureIndicator.className = 'feature-added-indicator';
          featureIndicator.style.animation = 'zoomIn 1s ease-out';
          featureIndicator.innerHTML = `
            <div class="feature-icon">⚡</div>
            <div class="feature-label">feature.js</div>
          `;
          featureFolder.appendChild(featureIndicator);
        }
      }
      
      createGitCommit('add feature', 'feature');
      showFeedback('⚡ Perfect! You made a commit on the feature branch. Notice how main branch remains unchanged!', 'success');
    }
  },
  {
    prompt: 'Push your branch to remote with <span style="color:#42b983;font-weight:bold">git push origin feature</span>.',
    command: 'git push origin feature',
    explanation: 'The git push command uploads your local branch to a remote repository. Like syncing your save to the cloud!',
    points: 22,
    help: 'Push uploads your commits to the remote repository. "origin" is the default name for your main remote repository.',
    action: () => {
      // Create a visual that shows the feature branch being uploaded to the cloud
      const branchStructure = document.getElementById('branch-structure');
      if (branchStructure) {
        const featureFolder = branchStructure.querySelector('.feature-folder');
        if (featureFolder) {
          // Add a cloud indicator above the feature folder to show it's synced
          const cloudIndicator = document.createElement('div');
          cloudIndicator.className = 'cloud-sync-indicator';
          cloudIndicator.style.animation = 'slideInDown 1s ease-out';
          cloudIndicator.innerHTML = `
            <div class="cloud-icon">☁️</div>
            <div class="sync-label">Synced to remote!</div>
          `;
          featureFolder.appendChild(cloudIndicator);
        }
      }
      
      createVisualElement(`
        <div class="remote-upload-icon">🌐</div>
        <div class="remote-label">Feature branch uploaded!</div>
        <div class="git-path">feature/ → origin/feature</div>
      `, 'slideInDown', 'remote-push');
      showFeedback('🌐 Branch pushed to remote! Your feature folder is now backed up in the cloud and ready for collaboration!', 'success');
    }
  },
  {
    prompt: 'Switch back to main and merge with <span style="color:#42b983;font-weight:bold">git checkout main && git merge feature</span>.',
    command: 'git checkout main && git merge feature',
    explanation: 'Switch back to main branch and merge your feature. This brings your feature changes into the main codebase.',
    points: 30,
    help: 'Merging combines the history of two branches. The feature branch changes become part of main.',
    action: () => {
      gitFlow.currentBranch = 'main';
      
      // Remove active class from feature folder and highlight main
      const branchStructure = document.getElementById('branch-structure');
      if (branchStructure) {
        const featureFolder = branchStructure.querySelector('.feature-folder');
        const mainFolder = branchStructure.querySelector('.main-folder');
        
        if (featureFolder) {
          featureFolder.classList.remove('active-branch');
        }
        
        if (mainFolder) {
          mainFolder.classList.add('active-branch');
          
          // Add merge indicator showing feature content flowing into main
          const mergeIndicator = document.createElement('div');
          mergeIndicator.className = 'merge-flow-indicator';
          mergeIndicator.style.animation = 'bounceIn 1.2s ease-out';
          mergeIndicator.innerHTML = `
            <div class="merge-arrow">🔄</div>
            <div class="merge-text">feature/ merged!</div>
          `;
          mainFolder.appendChild(mergeIndicator);
        }
      }
      
      createVisualElement(`
        <div class="merge-icon">🔀</div>
        <div class="merge-label">Feature merged into main!</div>
        <div class="git-path">All changes combined 🎯</div>
      `, 'bounceIn', 'merge-complete');
      
      showFeedback('🎯 Excellent! You successfully merged your feature into main. The workflow is complete - your feature is now part of the main project!', 'success');
    }
  }
];

let currentStep = 0;
let score = 0;

const scoreElement = document.getElementById('score');
const progressFill = document.getElementById('progress-fill');
const commandExplanation = document.getElementById('command-explanation');
const commandHelp = document.getElementById('command-help');

// Helper function to create visual elements with animations
function createVisualElement(content, animationClass = 'fadeIn', elementId = null) {
  const div = document.createElement('div');
  div.className = 'git-visual-item';
  if (elementId) div.id = elementId;
  div.style.animation = `${animationClass} 1s ease-out`;
  div.innerHTML = content;
  repoVisual.appendChild(div);
  return div;
}

// Helper function to create git commit visualization
function createGitCommit(message, branch) {
  const commitDiv = document.createElement('div');
  commitDiv.className = 'git-commit-node';
  commitDiv.innerHTML = `
    <div class="commit-circle ${branch}">
      <div class="save-icon">💾</div>
    </div>
    <div class="commit-info">
      <div class="commit-message">"${message}"</div>
      <div class="commit-branch">${branch}</div>
    </div>
  `;
  
  // Find git tree container or create one
  let gitTree = document.getElementById('git-tree');
  if (!gitTree) {
    gitTree = document.createElement('div');
    gitTree.id = 'git-tree';
    gitTree.className = 'git-tree-container';
    repoVisual.appendChild(gitTree);
  }
  
  // Add connection line if not first commit
  const existingCommits = gitTree.querySelectorAll('.git-commit-node');
  if (existingCommits.length > 0) {
    const line = document.createElement('div');
    line.className = `git-line ${branch}`;
    gitTree.appendChild(line);
  }
  
  commitDiv.style.animation = 'zoomIn 1s ease-out';
  gitTree.appendChild(commitDiv);
  gitFlow.commits.push({ message, branch });
}

// Helper function to create branch visualization with folder structure
function createGitBranch() {
  // Find the main repository visual to position the branch underneath
  const repoInit = document.getElementById('repo-init');
  
  // Create a comprehensive folder structure visual
  const branchDiv = document.createElement('div');
  branchDiv.className = 'git-folder-structure';
  branchDiv.id = 'branch-structure';
  branchDiv.innerHTML = `
    <div class="folder-tree">
      <div class="main-repo-ref">
        <div class="connector-line"></div>
        <div class="branch-split-point">
          <div class="split-icon">🔗</div>
        </div>
      </div>
      <div class="branch-folder-container">
        <div class="branch-folder main-folder">
          <div class="folder-icon">📁</div>
          <div class="folder-name">main/</div>
          <div class="folder-status">original</div>
        </div>
        <div class="branch-folder feature-folder">
          <div class="folder-icon">📂</div>
          <div class="folder-name">feature/</div>
          <div class="folder-status">branch created</div>
        </div>
      </div>
    </div>
    <div class="branch-creation-message">
      <span class="branch-icon">🌿</span>
      <span>New branch 'feature' spawned!</span>
    </div>
  `;
  branchDiv.style.animation = 'branchGrow 1.2s ease-out';
  
  // Position it after the repo init element
  if (repoInit) {
    repoInit.parentNode.insertBefore(branchDiv, repoInit.nextSibling);
  } else {
    repoVisual.appendChild(branchDiv);
  }
  
  gitFlow.featureBranch = 'feature';
}

// Helper function to show feedback with better styling
function showFeedback(message, type = 'success') {
  feedback.innerHTML = message;
  feedback.className = `feedback-${type}`;
  
  // Add a subtle pulse animation
  feedback.style.animation = 'pulse 0.5s ease-out';
  setTimeout(() => {
    feedback.style.animation = '';
  }, 500);
}

function updateProgress() {
  const progress = (currentStep / steps.length) * 100;
  progressFill.style.width = `${progress}%`;
}

function updateScore(points) {
  const oldScore = score;
  score += points;
  
  // Animate score change
  const scoreSpan = document.getElementById('score');
  scoreSpan.style.animation = 'scoreUp 0.6s ease-out';
  
  // Count up animation
  let current = oldScore;
  const increment = points / 20;
  const timer = setInterval(() => {
    current += increment;
    if (current >= score) {
      current = score;
      clearInterval(timer);
    }
    scoreSpan.textContent = Math.floor(current);
  }, 30);
  
  setTimeout(() => {
    scoreSpan.style.animation = '';
  }, 600);
}

function updateStep() {
  const step = steps[currentStep];
  stepPrompt.innerHTML = step.prompt;
  commandExplanation.innerHTML = step.explanation || '';
  commandHelp.innerHTML = step.help || 'Try to figure this one out!';
  input.value = '';
  input.disabled = false;
  button.disabled = false;
  feedback.innerHTML = '';
  updateProgress();
  
  // Add a subtle entrance animation to the step
  const tutorialStep = document.getElementById('tutorial-step');
  tutorialStep.style.animation = 'slideInUp 0.5s ease-out';
  setTimeout(() => {
    tutorialStep.style.animation = '';
  }, 500);
  
  // Focus on input for better UX
  setTimeout(() => input.focus(), 100);
}

updateStep();

// Add Enter key support
input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !button.disabled) {
    button.click();
  }
});

button.onclick = () => {
  const cmd = input.value.trim();
  if (cmd === steps[currentStep].command) {
    // Success animation
    button.style.background = 'linear-gradient(135deg, #42b983 0%, #2ecc40 100%)';
    button.textContent = '✅ Correct!';
    
    steps[currentStep].action();
    updateScore(steps[currentStep].points || 10);
    currentStep++;
    
    if (currentStep < steps.length) {
      setTimeout(() => {
        button.style.background = '';
        button.textContent = 'Execute Command';
        updateStep();
      }, 1500); // Show success state longer
    } else {
      const totalPoints = steps.reduce((sum, step) => sum + (step.points || 10), 0);
      stepPrompt.innerHTML = `
        <h2>🎉 Congratulations! Tutorial Complete! 🎉</h2>
        <p>🚀 You've mastered the essential Git commands!</p>
        <p>📊 Final Score: <strong>${score}/${totalPoints} points</strong></p>
        <p>🌟 You're now ready to start using Git in real projects!</p>
      `;
      button.disabled = true;
      input.disabled = true;
      
      // Celebration animation
      repoVisual.style.animation = 'celebrate 2s ease-out';
    }
  } else {
    // Error animation
    button.style.background = 'linear-gradient(135deg, #e74c3c 0%, #c0392b 100%)';
    button.textContent = '❌ Try Again';
    showFeedback(`💡 Try again! Type exactly: <code>${steps[currentStep].command}</code>`, 'error');
    
    // Shake animation for input
    input.style.animation = 'shake 0.5s ease-out';
    setTimeout(() => {
      input.style.animation = '';
      button.style.background = '';
      button.textContent = 'Execute Command';
    }, 1500);
  }
};

// Add enhanced animations and styles via CSS
const style = document.createElement('style');
style.textContent = `
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes bounceIn {
  0% { opacity: 0; transform: scale(0.3) translateY(20px); }
  50% { opacity: 1; transform: scale(1.05) translateY(-10px); }
  70% { transform: scale(0.9) translateY(0); }
  100% { transform: scale(1) translateY(0); }
}

@keyframes slideInUp {
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes slideInDown {
  from { opacity: 0; transform: translateY(-30px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes zoomIn {
  from { opacity: 0; transform: scale(0.5); }
  to { opacity: 1; transform: scale(1); }
}

@keyframes rotateIn {
  from { opacity: 0; transform: rotate(-180deg) scale(0.5); }
  to { opacity: 1; transform: rotate(0deg) scale(1); }
}

@keyframes branchGrow {
  0% { opacity: 0; transform: scale(0.8) translateY(20px); }
  50% { opacity: 0.7; transform: scale(1.05) translateY(-5px); }
  100% { opacity: 1; transform: scale(1) translateY(0); }
}

@keyframes pulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
}

@keyframes scoreUp {
  0% { transform: scale(1); }
  50% { transform: scale(1.2); color: #42b983; }
  100% { transform: scale(1); }
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
  20%, 40%, 60%, 80% { transform: translateX(5px); }
}

@keyframes celebrate {
  0%, 100% { transform: scale(1) rotate(0deg); }
  25% { transform: scale(1.05) rotate(1deg); }
  50% { transform: scale(1.1) rotate(-1deg); }
  75% { transform: scale(1.05) rotate(1deg); }
}

.feedback-success {
  background: rgba(66, 185, 131, 0.2) !important;
  border: 1px solid rgba(66, 185, 131, 0.4) !important;
  color: #42b983 !important;
}

.feedback-error {
  background: rgba(231, 76, 60, 0.2) !important;
  border: 1px solid rgba(231, 76, 60, 0.4) !important;
  color: #e74c3c !important;
}

/* Enhanced folder-based visual elements */
.folder-icon, .file-icon, .save-icon, .switch-icon, .feature-icon, .cloud-icon, .merge-icon, .split-icon, .branch-icon, .remote-upload-icon {
  font-size: 2.5em;
  margin-bottom: 0.3em;
  text-shadow: 0 2px 8px rgba(0,0,0,0.3);
}

.folder-label, .file-label, .switch-label, .feature-label, .cloud-label, .merge-label, .remote-label {
  font-weight: bold;
  color: #fff;
  font-size: 0.9em;
}

.git-status, .stage-status {
  font-size: 0.8em;
  color: #42b983;
  font-weight: bold;
  text-transform: uppercase;
  margin-top: 0.2em;
}

.git-path {
  font-size: 0.8em;
  color: #b8d1ff;
  font-style: italic;
  margin-top: 0.2em;
}

/* Git folder structure visualization */
.git-folder-structure {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
  margin: 20px 0;
  padding: 20px;
  background: rgba(0,0,0,0.1);
  border-radius: 12px;
  border: 2px solid rgba(100, 108, 255, 0.3);
}

.folder-tree {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
}

.main-repo-ref {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 10px;
}

.connector-line {
  width: 3px;
  height: 30px;
  background: linear-gradient(180deg, #646cff 0%, #42b983 100%);
  border-radius: 2px;
}

.branch-split-point {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #f39c12 0%, #e67e22 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 15px rgba(243, 156, 18, 0.4);
  margin: 5px 0;
}

.branch-folder-container {
  display: flex;
  justify-content: center;
  gap: 30px;
  margin-top: 10px;
}

.branch-folder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 15px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  border: 2px solid rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;
  min-width: 100px;
}

.branch-folder:hover {
  transform: translateY(-3px);
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.3);
}

.branch-folder.active-branch {
  background: rgba(66, 185, 131, 0.15);
  border-color: #42b983;
  box-shadow: 0 0 20px rgba(66, 185, 131, 0.3);
  transform: scale(1.1);
}

.folder-name {
  font-weight: bold;
  color: #fff;
  font-size: 0.9em;
}

.folder-status {
  font-size: 0.8em;
  color: #b8d1ff;
  font-style: italic;
}

.branch-creation-message {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 500;
  color: #42b983;
}

/* Feature added indicator - appears under feature folder */
.feature-added-indicator {
  margin-top: 10px;
  padding: 8px;
  background: rgba(66, 185, 131, 0.15);
  border-radius: 8px;
  border: 1px solid rgba(66, 185, 131, 0.3);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.feature-added-indicator .feature-icon {
  font-size: 1.5em;
}

.feature-added-indicator .feature-label {
  font-size: 0.8em;
  color: #42b983;
  font-weight: 500;
}

/* Cloud sync indicator - appears above feature folder */
.cloud-sync-indicator {
  margin-top: 10px;
  padding: 8px;
  background: rgba(52, 152, 219, 0.15);
  border-radius: 8px;
  border: 1px solid rgba(52, 152, 219, 0.3);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.cloud-sync-indicator .cloud-icon {
  font-size: 1.5em;
}

.cloud-sync-indicator .sync-label {
  font-size: 0.8em;
  color: #3498db;
  font-weight: 500;
}

/* Merge flow indicator - appears under main folder */
.merge-flow-indicator {
  margin-top: 10px;
  padding: 8px;
  background: rgba(155, 89, 182, 0.15);
  border-radius: 8px;
  border: 1px solid rgba(155, 89, 182, 0.3);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.merge-flow-indicator .merge-arrow {
  font-size: 1.5em;
}

.merge-flow-indicator .merge-text {
  font-size: 0.8em;
  color: #9b59b6;
  font-weight: 500;
}

/* Git tree visualization */
.git-tree-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  margin: 20px 0;
  padding: 20px;
  background: rgba(0,0,0,0.1);
  border-radius: 12px;
  border: 2px solid rgba(66, 185, 131, 0.3);
}

.git-commit-node {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 10px;
  background: rgba(255,255,255,0.05);
  border-radius: 8px;
  border: 1px solid rgba(255,255,255,0.1);
}

.commit-circle {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.commit-circle.main {
  background: linear-gradient(135deg, #646cff 0%, #535bf2 100%);
  box-shadow: 0 0 15px rgba(100, 108, 255, 0.4);
}

.commit-circle.feature {
  background: linear-gradient(135deg, #42b983 0%, #2ecc40 100%);
  box-shadow: 0 0 15px rgba(66, 185, 131, 0.4);
}

.commit-info {
  text-align: left;
}

.commit-message {
  font-weight: bold;
  color: #fff;
  font-size: 0.9em;
}

.commit-branch {
  font-size: 0.8em;
  color: #b8d1ff;
  font-style: italic;
}

.git-line {
  width: 3px;
  height: 20px;
  margin: 0 auto;
}

.git-line.main {
  background: linear-gradient(180deg, #646cff 0%, #535bf2 100%);
}

.git-line.feature {
  background: linear-gradient(180deg, #42b983 0%, #2ecc40 100%);
}
`;
document.head.appendChild(style);
