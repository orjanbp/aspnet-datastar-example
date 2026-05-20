namespace DotnetDatastar.Features.Todos.Web.Models;

public class FormPageHeaderViewModel
{
    public string PageTitle { get; set; } = string.Empty;
    public FormModeButton ActiveButton { get; set; } = FormModeButton.FormMode;
}


