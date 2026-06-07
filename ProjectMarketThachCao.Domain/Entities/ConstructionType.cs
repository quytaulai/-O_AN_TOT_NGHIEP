using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace ProjectMarketThachCao.Domain.Entities;

public class ConstructionType
{
    [Key]
    public Guid TypeId { get; set; }
    public string Name { get; set; } = null!; // Tran chim, Tran tha 60x60, Vach 1 mat...
    public string? Description { get; set; }
    public bool IsDeleted { get; set; }

    public ICollection<MaterialNorm> MaterialNorms { get; set; } = new List<MaterialNorm>();
}
