frappe.pages['assets-manager'].on_page_load = function(wrapper) {
    const page = frappe.ui.make_app_page({
        parent: wrapper,
        title: 'Assetss Manager',
        single_column: true
    });

    // Main container HTML
    $(wrapper).find('.layout-main-section').html(`
        <div id="assetss-manager-wrapper">
            <h3>Assetss List</h3>
            <div id="assetss-table"></div>
        </div>
    `);

    // Load and render Assetss records
    function render_assets() {
        frappe.call({
            method: "frappe.client.get_list",
            args: {
                doctype: "Assetss",
                fields: ["name", "asset_name", "category", "location", "status"],
                limit_page_length: 100
            },
            callback: function(r) {
                const assets = r.message || [];

                let html = `
                    <table class="table table-bordered">
                        <thead>
                            <tr>
                                <th>Asset Name</th>
                                <th>Category</th>
                                <th>Location</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                `;

                assets.forEach(asset => {
                    html += `
                        <tr data-asset="${asset.name}" data-location="${asset.location || ''}">
                            <td>${asset.asset_name || asset.name}</td>
                            <td>${asset.category || ''}</td>
                            <td>${asset.location || ''}</td>
                            <td>${asset.status || ''}</td>
                            <td>
                                <button class="btn btn-xs btn-primary move-asset-btn">
                                    Move
                                </button>
                            </td>
                        </tr>
                    `;
                });

                html += `</tbody></table>`;
                $('#assetss-table').html(html);

                bind_move_buttons();
            }
        });
    }

    // Attach click handler to Move buttons
    function bind_move_buttons() {
        $('#assetss-table').off('click', '.move-asset-btn');   // avoid duplicate bindings
        $('#assetss-table').on('click', '.move-asset-btn', function() {
            const row = $(this).closest('tr');
            const asset_name = row.data('asset');
            const current_location = row.data('location');

            const d = new frappe.ui.Dialog({
                title: 'Move Asset',
                fields: [
                    {
                        fieldname: 'asset',
                        label: 'Asset',
                        fieldtype: 'Data',
                        default: asset_name,
                        read_only: 1
                    },
                    {
                        fieldname: 'from_location',
                        label: 'From Location',
                        fieldtype: 'Data',
                        default: current_location,
                        read_only: 1
                    },
                    {
                        fieldname: 'to_location',
                        label: 'To Location',
                        fieldtype: 'Data',
                        reqd: 1
                    },
                    {
                        fieldname: 'moved_on',
                        label: 'Moved On',
                        fieldtype: 'Date',
                        default: frappe.datetime.get_today(),
                        reqd: 1
                    }
                ],
                primary_action_label: 'Move',
                primary_action(values) {
                    // Create Assetss Movement document
                    frappe.call({
                        method: "frappe.client.insert",
                        args: {
                            doc: {
                                doctype: "Assetss Movement",
                                asset: asset_name,
                                from_location: values.from_location,
                                to_location: values.to_location,
                                moved_on: values.moved_on
                            }
                        },
                        callback: function(r) {
                            d.hide();
                            frappe.msgprint(__('Asset moved successfully'));
                            render_assets(); // refresh list to show new location
                        }
                    });
                }
            });

            d.show();
        });
    }

    // Initial load
    render_assets();
};
