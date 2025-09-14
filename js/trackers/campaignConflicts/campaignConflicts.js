(function() {
// Campaign Conflicts Tracker

window.campaignConflicts = {
  getConflicts: function(campaign) {
    return (campaign.trackers && campaign.trackers.campaignConflicts) || [];
  },
  saveConflicts: function(campaign, conflicts) {
    campaign.trackers = campaign.trackers || {};
    campaign.trackers.campaignConflicts = conflicts;
    window.dataManager.saveCampaignsToLocalStorage(allCampaigns);
  },
  renderCampaignConflictsListView: function(container, campaign) {
    const conflicts = this.getConflicts(campaign);
    let html = `<div class="d-flex justify-content-between align-items-center mb-3">
      <h2>Campaign Conflicts</h2>
      <button class="btn btn-primary" id="add-conflict-btn">Add Conflict</button>
    </div>`;

    if (conflicts.length === 0) {
      html += '<div class="alert alert-info">No campaign conflicts yet.</div>';
    } else {
      html += '<div class="list-group mb-3">';
      conflicts.forEach((conflict, idx) => {
        html += `<div class="list-group-item">
          <div class="d-flex justify-content-between align-items-center">
            <div>
              <strong>${window.modalUtils.escapeHtml(conflict.title) || '(No Title)'}</strong>
              <span class="text-muted small d-block">vs. ${window.modalUtils.escapeHtml(conflict.antagonist) || 'N/A'}</span>
            </div>
            <div>
              <button class="btn btn-sm btn-info me-2" data-view-conflict="${idx}">View Details</button>
              <button class="btn btn-sm btn-danger" data-delete-conflict="${idx}">Delete</button>
            </div>
          </div>
        </div>`;
      });
      html += '</div>';
    }
    container.innerHTML = html;

    document.getElementById('add-conflict-btn').onclick = () => {
      this.renderCampaignConflictsFormModal(campaign, null);
    };

    container.querySelectorAll('[data-view-conflict]').forEach(btn => {
      btn.onclick = () => {
        const index = parseInt(btn.getAttribute('data-view-conflict'));
        this.renderCampaignConflictEntryView(conflicts[index], campaign, index);
      };
    });

    container.querySelectorAll('[data-delete-conflict]').forEach(btn => {
      btn.onclick = () => {
        const index = parseInt(btn.getAttribute('data-delete-conflict'));
        const conflictName = conflicts[index] && conflicts[index].title ? conflicts[index].title : 'this conflict';
        const conflictNameEscaped = window.modalUtils.escapeHtml(conflictName);
        window.modalUtils.showConfirmModal(
          'Delete Conflict',
          `Are you sure you want to delete the conflict "${conflictNameEscaped}"? This action cannot be undone.`,
          () => { // onConfirm
            conflicts.splice(index, 1);
            this.saveConflicts(campaign, conflicts);
            this.renderCampaignConflictsListView(container, campaign);
          },
          null // onCancel
        );
      };
    });
  },
  renderCampaignConflictEntryView: function(conflictData, campaign, index) {
    const esc = window.modalUtils.escapeHtml;

    let viewHtml = `
      <dl class="row">
        <dt class="col-sm-3">Conflict Title:</dt>
        <dd class="col-sm-9">${esc(conflictData.title) || 'N/A'}</dd>

        <dt class="col-sm-3">Antagonist/Situation:</dt>
        <dd class="col-sm-9">${esc(conflictData.antagonist) || 'N/A'}</dd>

        <dt class="col-sm-3">Notes:</dt>
        <dd class="col-sm-9"><pre style="white-space: pre-wrap; word-wrap: break-word;">${esc(conflictData.notes) || 'N/A'}</pre></dd>
      </dl>
    `;

    let footerHtml = `
      <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
      <button type="button" class="btn btn-primary" id="editConflictFromViewBtn">Edit</button>
    `;

    window.modalUtils.showModal(`View Conflict: ${esc(conflictData.title)}`, viewHtml, footerHtml);

    document.getElementById('editConflictFromViewBtn').onclick = () => {
      this.renderCampaignConflictsFormModal(campaign, index, true);
    };
  },
  renderCampaignConflictsFormModal: function(campaign, idx, isEditFromView = false) {
    const conflicts = this.getConflicts(campaign);
    const conflict = idx != null ? {...conflicts[idx]} : { title: '', antagonist: '', notes: '' };
    const esc = window.modalUtils.escapeHtml;

    let formHtml = `<form id="conflict-form-modal">
      <div class="mb-3">
        <label for="conflict-title-modal" class="form-label">Conflict Title/Identifier</label>
        <input class="form-control" id="conflict-title-modal" name="title" value="${esc(conflict.title)}" required />
      </div>
      <div class="mb-3">
        <label for="conflict-antagonist-modal" class="form-label">Adventurers vs. (Antagonist/Situation)</label>
        <input class="form-control" id="conflict-antagonist-modal" name="antagonist" value="${esc(conflict.antagonist)}" />
      </div>
      <div class="mb-3">
        <label for="conflict-notes-modal" class="form-label">Notes</label>
        <textarea class="form-control" id="conflict-notes-modal" name="notes" rows="5">${esc(conflict.notes)}</textarea>
      </div>
    </form>`;

    let footerHtml = `
      <button type="button" class="btn btn-secondary" id="cancelConflictFormBtn">Cancel</button>
      <button type="button" class="btn btn-success" id="saveConflictFormBtn">Save</button>
    `;

    const modalTitle = idx != null ? `Edit Conflict: ${esc(conflict.title)}` : 'Add New Conflict';
    window.modalUtils.showModal(modalTitle, formHtml, footerHtml);

    document.getElementById('cancelConflictFormBtn').onclick = () => {
      if (isEditFromView && idx != null) {
        this.renderCampaignConflictEntryView(conflicts[idx], campaign, idx);
      } else {
        window.modalUtils.hideModal();
      }
    };

    document.getElementById('saveConflictFormBtn').onclick = () => {
      const form = document.getElementById('conflict-form-modal');
      const newConflictData = {
        title: form.title.value.trim(),
        antagonist: form.antagonist.value.trim(),
        notes: form.notes.value.trim()
      };

      if (!newConflictData.title) {
          window.modalUtils.showAlertModal('Validation Error', 'Title is required.', null);
          return;
      }

      if (idx != null) {
        conflicts[idx] = newConflictData;
      } else {
        conflicts.push(newConflictData);
      }
      this.saveConflicts(campaign, conflicts);

      window.modalUtils.hideModal();
      const mainContentContainer = document.getElementById('main-content');
      if (mainContentContainer) {
          this.renderCampaignConflictsListView(mainContentContainer, campaign);
      }
    };
  }
};
})();